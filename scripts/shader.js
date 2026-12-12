/** Pure shader source adapter. No changes to the core class or global shaders. */
export const MANAGED = 0x40;
export const ANIMATED = 0x80;
export const MASK_OFFSET = 1254 / 4096;

/** Refuse unknown layouts instead of falling back to tinting/pulsing the housing. */
export function buildFragment(source) {
  if (typeof source !== "string") throw new Error("Core ring fragment source is unavailable.");
  for (const symbol of ["vRingTextureCoord", "tokenRingTexture", "vRingColor", "vStates", "unpremultiplySafe"]) {
    if (!new RegExp(`\\b${symbol}\\b`).test(source)) throw new Error(`Unsupported core ring shader: missing ${symbol}.`);
  }
  // Verify the actually loaded built-in effect, not a hard-coded entire shader.
  for (const anchor of ["vec3 pulseColor = vRingColor * redChannel * pulseFactor;",
    "float mixFactor = step(vRingColorBand.x, dist) - step(vRingColorBand.y, dist);"]) {
    if (source.split(anchor).length !== 2) throw new Error("Core pulse/color-band implementation differs from the inspected v14 source signatures.");
  }
  const signature = /vec4\s+colorizeTokenRing\s*\(\s*(?:in\s+)?vec4\s+(\w+)\s*,\s*(?:in\s+)?float\s+(\w+)\s*\)\s*\{/g;
  const matches = [...source.matchAll(signature)];
  if (matches.length !== 1 || source.split("vec4 _main() {").length !== 2) {
    throw new Error("Unsupported core ring shader function signatures.");
  }
  const renamed = source.replace(signature, (match) => match.replace("colorizeTokenRing", "tronCoreColorizeTokenRing"));
  return renamed.replace("vec4 _main() {", `${ringFunction}\nvec4 _main() {`);
}

export const ringFunction = `
uniform float tronGain;
vec4 colorizeTokenRing(in vec4 tronRing, in float tronDist) {
  // Native UV scale correction can move beyond the sprite's atlas rectangle.
  // Clip before both the managed and core paths so auxiliary cells never draw.
  if (any(lessThan(vRingTextureCoord, vec2(0.0))) ||
      any(greaterThan(vRingTextureCoord, vec2(1254.0 / 4096.0, 1254.0 / 2048.0)))) return vec4(0.0);
  if ((vStates & ${MANAGED}U) == 0U) return tronCoreColorizeTokenRing(tronRing, tronDist);
  vec3 base = unpremultiplySafe(tronRing);
  float lightMask = texture(tokenRingTexture, vRingTextureCoord + vec2(${MASK_OFFSET}, 0.0)).a;
  float luminance = max(base.r, max(base.g, base.b));
  float gain = ((vStates & ${ANIMATED}U) != 0U) ? tronGain : 1.0;
  vec3 neutral = vec3(min(base.r, min(base.g, base.b)));
  vec3 housing = mix(base, neutral, step(0.001, lightMask)) * (1.0 - lightMask);
  // Retain the hot cores of the source rails. Make an achromatic, near-black
  // tint legible with two narrow silver edges around a dark center. This also
  // works for custom palettes without spending another core state bit.
  float hot = smoothstep(0.10, 0.90, base.r);
  vec3 emission = mix(vRingColor, vec3(1.0), 0.65 * hot) * luminance;
  if (max(vRingColor.r, max(vRingColor.g, vRingColor.b)) < 0.05) {
    float edge = smoothstep(0.40, 0.63, luminance) * (1.0 - smoothstep(0.72, 0.98, luminance));
    emission = mix(vRingColor, vec3(0.95), edge);
  }
  vec3 light = emission * lightMask * gain;
  return vec4(housing + light, 1.0) * tronRing.a;
}
`;

export function pulseGain(milliseconds, { period = 3, intensity = 0.45, enabled = true } = {}) {
  if (!enabled) return 1;
  const seconds = Number.isFinite(period) ? Math.min(12, Math.max(1, period)) : 3;
  const depth = Number.isFinite(intensity) ? Math.min(1, Math.max(0, intensity)) : 0.45;
  const phase = ((milliseconds % (seconds * 1000)) / (seconds * 1000)) * 2 * Math.PI;
  return 1 - depth * (0.5 - 0.5 * Math.cos(phase));
}

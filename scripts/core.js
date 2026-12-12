/** Pure policy: no Foundry globals, document mutations, text inference, or rendering. */
export const ID = "tron-identity-rings";
export const CLASSIFICATIONS = Object.freeze({
  loyalist: "Red — CLU / MCP loyalists",
  corrupted: "Orange — CLU himself / reprogrammed programs",
  search: "Yellow — Search engines / researchers / hackers / administrators",
  military: "Green — Military / medical / technical programs",
  protector: "Blue — Default User-created / User-loyal programs",
  utility: "Indigo — System utilities / data pushers",
  entertainment: "Violet — Art / entertainment",
  iso: "White — ISOs / Users",
  null: "Black — Nulls / zombie programs"
});
export const PALETTE = Object.freeze({
  loyalist: "#ff3038", corrupted: "#ff8b26", search: "#ffe43b", military: "#48ed69",
  protector: "#28aaff", utility: "#503aff", entertainment: "#c643ff", iso: "#ffffff", null: "#080808"
});
// The old teal option included healthcare. Keep old document flags readable
// without mutating imported actors, synthetic actors or per-token overrides.
export const canonical = key => key === "outland" ? "military" : key;
const has = (object, key) => Object.hasOwn(object, key);

/**
 * The oldest sf2e release this build was written against. Later releases are
 * accepted: nothing here depends on the system's version number, only on the
 * structures it reads (system.traits.value, and system.slug on ancestry and
 * background items), and the renderer checks the loaded core ring shader
 * itself before registering. Pinning to one exact release meant every system
 * update switched the module off.
 */
export const MIN_SYSTEM_VERSION = "1.6.1";

/** Compare dotted numeric versions; anything after the numbers is ignored. */
export function versionAtLeast(version, minimum) {
  const parts = value => (String(value ?? "").match(/^\d+(?:\.\d+)*/)?.[0] ?? "").split(".").map(Number);
  const a = parts(version);
  const b = parts(minimum);
  if (!String(version ?? "").match(/^\d/)) return false;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const x = a[i] ?? 0;
    const y = b[i] ?? 0;
    if (x !== y) return x > y;
  }
  return true;
}

/** Why this world cannot run the integration, or null when it can. */
export function unsupportedReason({ systemId, systemVersion, generation }) {
  if (systemId === "sf2e" && generation === 14 && versionAtLeast(systemVersion, MIN_SYSTEM_VERSION)) return null;
  return `This build targets Foundry v14 with sf2e ${MIN_SYSTEM_VERSION} or later.`;
}
export const isClassification = value => typeof value === "string" && has(CLASSIFICATIONS, value);
export const flagsOf = document => document?.flags?.[ID] ?? {};
const SOURCES = ["ancestry.slug", "background.slug", "traits"];

// Only normalize saved RC1–4 policies. New edits still go through strict validation.
// Foundry may merge new defaults into saved settings before returning the object.
export function readPolicy(config) {
  if (!config?.palette || !has(config.palette, "outland")) return validateConfig(config);
  const { outland, ...kept } = config.palette;
  const palette = { ...PALETTE, ...kept };
  if (palette.utility?.toLowerCase() === "#b16bff") palette.utility = PALETTE.utility;
  // RC4 explicitly recommended a green/teal swap. Retire its teal default too.
  if (palette.military?.toLowerCase() === "#25dfcf") palette.military = PALETTE.military;
  const rules = Array.isArray(config.rules)
    ? config.rules.map(rule => ({ ...rule, classification: canonical(rule?.classification) }))
    : config.rules;
  return validateConfig({ ...config, palette, rules, fallback: canonical(config.fallback) });
}

export function validateConfig(config) {
  if (config?.palette && has(config.palette, "outland")) throw new Error("The outland key was retired. Use military for green.");
  if (!config || !Array.isArray(config.rules)) throw new Error("Rules must be an array.");
  if (config.rules.length > 200) throw new Error("At most 200 automatic rules are supported.");
  if (config.fallback !== "unchanged" && !isClassification(config.fallback)) throw new Error("Invalid fallback.");
  for (const key of Object.keys(CLASSIFICATIONS)) {
    if (!/^#[0-9a-f]{6}$/i.test(config.palette?.[key] ?? "")) throw new Error(`Invalid six-digit color for ${key}.`);
  }
  config.rules.forEach((rule, index) => {
    if (!rule || typeof rule.label !== "string" || !rule.label.trim() ||
      !Number.isFinite(rule.priority) || !SOURCES.includes(rule.source) ||
      typeof rule.value !== "string" || !rule.value.trim() || !isClassification(rule.classification) ||
      !["any", "character", "npc"].includes(rule.actorType ?? "any") ||
      (rule.enabled !== undefined && typeof rule.enabled !== "boolean")) {
      throw new Error(`Invalid rule ${index + 1}: label, numeric priority, source, exact value, classification and actorType are required.`);
    }
  });
  return config;
}

/** SF2e 1.6.1 onward: build items use system.slug; both creature types have system.traits.value. */
export function structuredValues(actor, source) {
  if (!["character", "npc"].includes(actor?.type)) return [];
  if (source === "traits") return (actor.system?.traits?.value ?? []).filter(v => typeof v === "string");
  const type = { "ancestry.slug": "ancestry", "background.slug": "background" }[source];
  if (!type || actor.type !== "character") return [];
  return Array.from(actor.items ?? []).filter(i => i.type === type)
    .map(i => i.system?.slug).filter(v => typeof v === "string" && v.length);
}

export function orderedRules(rules) {
  return rules.map((rule, index) => ({ ...rule, index }))
    .sort((a, b) => a.priority - b.priority || a.index - b.index);
}

export function resolve(actor, token, config) {
  const unchanged = (source, reason) => ({ managed: false, classification: null, source, reason, matches: [] });
  if (!["character", "npc"].includes(actor?.type)) return unchanged("unsupported", "Only PCs and NPCs are supported.");
  const tokenChoice = canonical(flagsOf(token).classification ?? "inherit");
  const actorChoice = canonical(flagsOf(actor).classification ?? "automatic");
  const chosen = (classification, source, matches = []) => ({
    managed: true, classification, color: config.palette[classification], source, matches
  });
  if (tokenChoice === "unmanaged") return unchanged("token", "Token opted out.");
  if (isClassification(tokenChoice)) return chosen(tokenChoice, "token");
  if (tokenChoice !== "inherit") return unchanged("invalid", "Unknown token classification; left unchanged.");
  if (actorChoice === "unmanaged") return unchanged("actor", "Actor opted out.");
  if (isClassification(actorChoice)) return chosen(actorChoice, "actor");
  if (actorChoice !== "automatic") return unchanged("invalid", "Unknown actor classification; left unchanged.");
  const matches = orderedRules(config.rules).filter(rule =>
    rule.enabled !== false && ((rule.actorType ?? "any") === "any" || rule.actorType === actor.type) &&
    structuredValues(actor, rule.source).includes(rule.value));
  if (matches.length) return chosen(matches[0].classification, "rule", matches);
  if (isClassification(config.fallback)) return chosen(config.fallback, "fallback");
  return unchanged("fallback", "No match; appearance unchanged.");
}

/** Only fields owned by this integration. Never replace the whole ring or token object. */
export function ringPatch(token, appearance, { enabled = false } = {}) {
  if (!enabled || !appearance.managed) return {};
  const patch = {};
  if (flagsOf(token).managed !== true) patch[`flags.${ID}.managed`] = true;
  if (token?.ring?.enabled !== true) patch["ring.enabled"] = true;
  if (String(token?.ring?.colors?.ring ?? "").toLowerCase() !== appearance.color.toLowerCase()) {
    patch["ring.colors.ring"] = appearance.color;
  }
  return patch;
}

/** World-actor edits reach linked copies only; a synthetic edit reaches just its token. */
export function sceneTargets(actor, scenes) {
  if (actor.isToken) return actor.token ? [actor.token] : [];
  return Array.from(scenes).flatMap(scene => Array.from(scene.tokens ?? []))
    .filter(token => token.actorLink === true && token.actorId === actor.id);
}

export function electedGM(users) {
  return Array.from(users).filter(user => user.active && user.isGM)
    .sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0)[0]?.id ?? null;
}

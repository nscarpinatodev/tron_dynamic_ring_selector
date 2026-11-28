# TRON Identity Rings 0.1.0-rc.4

Fixes the module refusing to activate after a Starfinder system update.

RC3 was pinned to `sf2e` exactly 1.6.1 in three places: the manifest's system
relationship (`minimum` and `maximum` both 1.6.1), the renderer's registration
check, and the `ready` hook. With any later system release installed, Foundry
would not let the module be enabled at all, and had it been enabled the two code
checks would each have switched the integration off.

## Changes

- The manifest now requires `sf2e` 1.6.1 as a minimum, with no maximum.
- The renderer and the `ready` hook share one check (`unsupportedReason` in
  `scripts/core.js`): Foundry v14 and `sf2e` 1.6.1 or later.
- Nothing else changed. The shader, atlas and spritesheet are byte-identical to
  RC3, so the retained WebGL evidence still applies. No actor/token migration is
  required.

The version number was never what mattered. The module reads `system.traits.value`
and the `system.slug` of ancestry and background items, and extends the core ring
shader. The renderer already inspects the loaded shader before registering and
refuses on any layout it does not recognise; that check stays as it was and is
what protects against a core change.

## Update

In Foundry Setup, update **TRON Identity Rings** using the testing manifest:

```text
https://raw.githubusercontent.com/nscarpinatodev/tron_dynamic_ring_selector/main/module.json
```

Confirm version `0.1.0-rc.4`, enable the module in the world, then reload every
connected browser. Keep (or choose) the TRON native ring style in core settings.

Manual ZIP: `tron-identity-rings-0.1.0-rc.4.zip`. Target: Foundry v14 / sf2e 1.6.1
or later.

## Verification

Checked against Foundry 14.371 with `sf2e` 1.7.2: the core ring shader still has
every symbol, anchor and method the renderer requires, the two state bits the
module uses are still free, and ancestry and background items still carry
`system.slug`.

Run inside Foundry 14.371 / `sf2e` 1.7.2, in a test world: the module enables,
registers its ring style without error and reports ready once the style is
selected in core settings. Three unlinked NPC tokens given the protector,
military and loyalist classifications received enabled rings in the palette
colours (`#28aaff`, `#48ed69`, `#ff3038`) and drew them on the canvas; an
unclassified token was left unchanged. This was a short smoke test, not the full
[manual checklist](MANUAL-TESTS.md), so the manifest still has no `verified`
core version.

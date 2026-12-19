# TRON Identity Rings 0.1.0-rc.6

Adds update notices. Nothing about the rings changes.

## Changes

- The module now requires
  [Scorpious187's Module Library](https://github.com/nscarpinatodev/scorpious187s-lib)
  0.3.0 or later. The library shows a GM a notice at world load when a newer
  version of this module has been published.
- The manifest's author entry now carries the project's GitHub URL. That is how
  the library recognises the module.
- Nothing else changed. The scripts, shader, atlas, spritesheet, styles and
  language file are byte-identical to RC5, so the retained GLES evidence still
  applies. No setting or flag is touched and no actor/token migration is
  required.

## Update

In Foundry Setup, update **TRON Identity Rings** from the testing channel.

```text
https://raw.githubusercontent.com/nscarpinatodev/tron_dynamic_ring_selector/main/module.json
```

Foundry should offer to add the library alongside the module. If it does not,
add it yourself before enabling this module; its
[README](https://github.com/nscarpinatodev/scorpious187s-lib#installation) has
the address to paste into Foundry.

Confirm version `0.1.0-rc.6`, enable the module and the library in the world,
then reload every connected browser. Keep (or choose) the TRON native ring style
in core settings.

Coming from RC4 or earlier, follow the RC5
[upgrade steps](https://github.com/nscarpinatodev/tron_dynamic_ring_selector/blob/main/docs/RELEASE-0.1.0-rc.5.md#upgrading-existing-worlds)
for existing tokens.

Manual ZIP: `tron-identity-rings-0.1.0-rc.6.zip`. Extracting the ZIP by hand does
not fetch the library, so add it separately. Target: Foundry v14 / sf2e 1.6.1 or
later.

## Verification

34 Node tests, five Python manifest tests and all five runtime syntax checks
passed, and the packaged ZIP passed `tools/verify-release.py`.

Not run inside Foundry. Neither the dependency prompt nor the update notice has
been exercised in a world; a notice can only appear once a release newer than
the installed one is published. The
[manual checklist](https://github.com/nscarpinatodev/tron_dynamic_ring_selector/blob/main/docs/MANUAL-TESTS.md)
is still outstanding, so the manifest still has no `verified` core version.

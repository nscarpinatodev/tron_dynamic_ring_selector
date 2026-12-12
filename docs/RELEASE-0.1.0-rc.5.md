# TRON Identity Rings 0.1.0-rc.5

This testing build updates the campaign palette and preserves the three-second
stationary pulse, ring geometry, and existing flag keys wherever possible.

| Classification key | Campaign classification | Default color |
| --- | --- | --- |
| `loyalist` | Programs loyal to CLU or the MCP | Red `#ff3038` |
| `corrupted` | CLU himself and reprogrammed programs | Orange `#ff8b26` |
| `search` | Search engines, researchers, hackers and administrators | Yellow `#ffe43b` |
| `military` | Military, medical and technical programs | Green `#48ed69` |
| `protector` | Default User-created and User-loyal programs | Blue `#28aaff` |
| `utility` | System utilities and data pushers | Indigo `#503aff` |
| `entertainment` | Art and entertainment programs | Violet `#c643ff` |
| `iso` | ISOs and Users | White `#ffffff` |
| `null` | Nulls and zombie programs | Black `#080808` |

### Upgrading existing worlds

In **TRON bulk classification → Preview and apply**, keep existing classifications.
Select affected templates and scene tokens, then apply their appearance. Review
independent unlinked copies separately. The module reads old outland/healthcare
flags, rules and fallbacks as green. Review former outland-only NPCs individually
because the previous flag did not distinguish them from medics. Utility programs
move to indigo. Custom palette values on retained keys survive except the old
default purple on utility and the previously suggested teal on military. The new
policy omits the retired outland key. No document is rewritten on activation.

Assign CLU and actual Users explicitly if old flags grouped them with their
followers or creations. No names are parsed. The black preset uses a dark center
with thin pulsing silver edges. Foundry friendly/neutral/hostile disposition stays
independent from these campaign colors.

## Validation

The Node and Python tests cover policy, controller, manifest and shader contracts.
The isolated ring function was exercised using Mesa OpenGL ES 3.2 on llvmpipe
with the module atlas. Checks covered all nine colors and 36 sampling cases.
Chromium was unavailable in this workspace. Browser WebGL2 and actual Foundry
canvas integration still need testing. See MANUAL-TESTS.md.

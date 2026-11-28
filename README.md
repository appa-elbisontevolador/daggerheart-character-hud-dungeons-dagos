# Daggerheart Character HUD (0.1.0)
Experimental independent module for Foundry VTT 14 / Foundryborne Daggerheart 2.12. Not yet tested in a live world.

## Local installation
Copy this directory (named `daggerheart-character-hud`) into Foundry User Data `Data/modules/`. Restart Foundry and enable the module in a Daggerheart test world. No build step is required. Select a character token or target one. Observer permission is required to view; Owner or GM to edit. Adversaries are excluded. The X leaves a reopen tab; a new selection reopens the HUD. Drag the header to move; use the slider or bottom corner to scale (50–200%). Settings are local to each client. The plus button marks HP, stress and armor, or gains Hope; minus reverses the operation. Armor delegates to the system's updateArmorValue method.

## GitHub
Push all source files (including `.github/workflows/release.yml`) to main. Update `module.json` version before tagging. Push tag `v0.1.0` to build and publish release assets automatically. GitHub repository must allow Actions and release creation. For standard Foundry URL installation, release assets must be publicly accessible. Use `https://github.com/OWNER/REPO/releases/latest/download/module.json` in Add-on Modules > Install Module. No Pages necessary.

## Tests
`node --test tests/*.test.mjs` and `node --check scripts/main.mjs`. Tests mock actors; live Foundry integration remains unverified. Check selection, targets, linked and unlinked tokens, observer/owner/GM, armor effects, simultaneous edits, scene changes, compact/closed views and scale persistence before production. The module uses a lightweight DOM overlay rather than ApplicationV2 for predictable compact scaling. No adversary features, direct pip editing or automated damage resolution in this version. Source API reference: https://github.com/Foundryborne/daggerheart/tree/2.12.0 .

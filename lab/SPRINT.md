# Unwritten staging handoff

Run `node lab/check.mjs` from the repository root on Node 22 or newer. It checks inline script syntax and runs nine offline suites. All test seasons are fictional. Randomized season lengths vary.

## Integrated on the development branch

- Draft discard prompts, picker alignment, clipboard fallback clearing and stale request checks.
- Draft-only save filter and refresh warnings after publication.
- Narrator package inventory reconstruction at both episode boundaries. Unknown inventories must be reviewed.
- Chronicles → Cinematics includes season filters and thumbnails. To add a cleared clip, add an object with title, season, src and optional thumbnail to cinematicCatalog in index.html. Use relative or HTTPS MP4 links and JPG, PNG, WebP or AVIF posters. The catalog starts empty.

## Offline prototypes

- draft-recovery.mjs tests ten revisions per moderator, season and episode. It needs a privacy-reviewed storage adapter and editor wiring. It does not autosave live stories.
- publication-model.mjs serializes competing requests in memory. It cannot establish database isolation, server permissions or atomicity.
- narrative-review.mjs checks explicit structured claims against trusted episode packages. Prose still requires review. Callback prompts are optional.
- legacy-life.mjs and legacy-campaign.mjs model inherited perks, one free respec, branching travel and replayable saves. XP rules and routes are provisional. Local logs are editable and unsuitable for enforcing entitlements.

## Next priorities

1. Reproduce same-draft changes by two editors in a fixture. No verified episode revision column exists here. Propose an offline transaction with an expected revision and test stale updates. Avoid sending story text in URL filters.
2. Exercise changes of season and logout during asynchronous operations. Test real mobile navigation and media playback when a working browser and cleared media are available.
3. Add cross-episode revival evidence, inventory checks against narrative claims and automated draft recovery with scoped cleanup.
4. Validate finale and rollback in a disposable staging database if available. Keep production and official simulations untouched.
5. Continue weapon balance analysis and backlog prototypes after blockers. Preserve Arena mechanics.

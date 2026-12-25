# Unwritten staging handoff

Run `node lab/check.mjs` from the repository root on Node 22 or newer. It checks inline script syntax and runs eighteen offline suites. All test seasons are fictional. Randomized season lengths vary.

## Integrated on the development branch

- Draft discard prompts, picker alignment, clipboard fallback clearing and stale request checks.
- Draft-only save filter and refresh warnings after publication.
- Narrator package inventory reconstruction at both episode boundaries. Unknown inventories must be reviewed.
- Chronicles → Cinematics includes season filters and thumbnails. To add a cleared clip, add an object with title, season, src and optional thumbnail to cinematicCatalog in index.html. Use relative or HTTPS MP4 links and JPG, PNG, WebP or AVIF posters. The catalog starts empty.

## Offline prototypes

- draft-recovery.mjs tests ten revisions per moderator, season and episode. It now has a debounced autosave adapter with conflict, cancellation and cleanup tests. It needs a privacy-reviewed storage adapter and editor wiring. It does not autosave live stories.
- publication-model.mjs serializes competing requests in memory. It cannot establish database isolation, server permissions or atomicity.
- narrative-review.mjs checks explicit structured claims against trusted episode packages. Prose still requires review. Callback prompts are optional.
- legacy-life.mjs and legacy-campaign.mjs model inherited perks, one free respec, branching travel and replayable saves. XP rules and routes are provisional. Local logs are editable and unsuitable for enforcing entitlements.

## Previous priorities at kickoff

1. Reproduce same-draft changes by two editors in a fixture. No verified episode revision column exists here. Propose an offline transaction with an expected revision and test stale updates. Avoid sending story text in URL filters.
2. Exercise changes of season and logout during asynchronous operations. Test real mobile navigation and media playback when a working browser and cleared media are available.
3. Add cross-episode revival evidence, inventory checks against narrative claims and automated draft recovery with scoped cleanup.
4. Validate finale and rollback in a disposable staging database if available. Keep production and official simulations untouched.
5. Continue weapon balance analysis and backlog prototypes after blockers. Preserve Arena mechanics.

## Dec 25, 2026 · 13:20 Eastern checkpoint

Starting commit 1fa3d2a1cfb853c8965bcddd05c19e317c3e95c8. No production, database, official season or engine changes. Run `node lab/check.mjs` before the next commit.

### Implemented on branch

- Editor retains local edits on stale listings, prompts before a season switch or explicit logout, requests a browser unload warning, clears private editor state at forced sign-out and ignores stale results. Save, delete and publication check the loaded row against a fresh read. An intervening newer edit during save remains visible. A forced sign-out prioritizes clearing private data and can still discard unsaved text.
- Cinematics rejects malformed or duplicate clips, keeps the current selection on repeat clicks, supports focus and retry, and still contains no invented footage. Profile responses are tied to their originating panel. Missing averages now sort last.
- All 14 offline suites passed on Node 24.24.0. The integrated run parsed 14 scripts, reviewed four fictional episode packages and verified 1, 4, 7 and 11 episodes respectively in the 2, 8, 14 and 24 entrant matrix. Episode lengths vary. The tests use mock DOM and read/write adapters, plus the actual engine with invented contenders. No native browser test ran. Chromium lacked its executable and the local display server could not open a socket.

### Lab only

- revision-test.mjs shows stale overwrites with a published flag alone. Two Node workers compete for one shared version pointer in save/save, save/publish and publish/publish races. One change wins. This checks a proposed concurrency rule, separate from the serialized publication model.
- Review now requires equipment claims and the previous successful review for subsequent episodes. Tests cover compressed event counts, cause and actor, depletion, theft, cross-episode revivals, full standings and champion gating. These checks do not certify prose or block live publication.
- Legacy validates every route, two parents, malformed logs and a 10,000-action escaped save that formerly exceeded the read limit. Local logs are not trusted for rewards.
- arena-scope.mjs isolates pending reads, drafts and results by session, staff, Arena and season. career.mjs rebuilds only public, complete, revealed standings from the latest snapshot revision. Neither has production wiring.
- balance-sample.json records one run of `node lab/balance.mjs` across 44 fictional seasons, rotating 11 starting weapons across each of 11 positions and all four selected equipment options. Hammer recorded 9 wins and 71 kill events. Bow recorded 4 and 41. This single Warrior build favors strength and combat. Counts follow starting loadout even after swaps and include kills before revivals. Do not rebalance from this sample.

### Server contract to verify next

A fresh read cannot prevent a write between verification and commit. No server revision field or deployed function body was verified. A proposed conditional update inside an authorized, season-locked transaction would look like the following. This is a design sketch only. No migration was applied.

```sql
UPDATE episodes
SET title = :title, content = :content, revision = revision + 1
WHERE id = :draft AND season_id = :active_season
  AND published = false AND revision = :loaded_revision
RETURNING id, revision;
```

Require exactly one updated row. Keep content in request bodies. Validate moderator access and active season server-side, increment the revision on every edit, unpublish and publication, and enforce the same expected revision on delete and publish. Bind narration approval to that revision. Check order, import results, apply standings and mark publication in one transaction. Verify rollback after each phase in an isolated fixture. Block alternate write paths from skipping the checks.

### Follow-through from 027b55c

The expanded run passed all 18 suites, including five fictional packages through the storyboard and narrator checker, and a separate 2/8/14/24 matrix with 1/4/7/9 episodes. Equipment, attribution, cross-episode deaths, missing contenders, inactive combatants and premature champion disclosure have negative fixtures.

- Registration now includes Compare weapon proficiency. Pin one complete build, adjust attributes, height or background, and compare the scores for every available weapon. Pinning is page-local and does not change submission or the engine. Weight and attribute order checks cover all 11 selectable weapons. A second simulated-DOM pass exercised the full registration script.
- The local [review command](REVIEW.md) processes trusted packages and independent claims in order, tracks evidence across episodes and allows callbacks only by explicit season policy. It reports counts and failure stages without echoing inputs. The storyboard adapter creates private structured combat beats. It generates no media.
- Ledger tests cover illustrative earned tokens based on replay, moderator action history stripped of story contents and read-only archive eligibility. There is no shop, paid integration, live audit trail or automatic reset.
- Three paired reviewers worked on editor/publication, narration/QA and Cinematics/Legacy. Cross-review caught a stale notification after sign-out, an oversized escaped Legacy replay and the need to reject post-elimination attacks. Patches and regression tests are included.

### Next checkpoint

1. Exercise clipboard rejection after logout, navigation during a draft write, and delayed publication responses. Keep server-side revision enforcement, database rollback, real browser playback and mobile layout unverified until directly exercised.
2. Test the review CLI against a complete freshly generated fictional season including compression metadata, with independent claim mutations. Add a local review aid for discrepancies that avoids logging private material.
3. Compare starting weapon results on contrasting legal builds, controlling gear and slot. Expand the ledger and multi-Arena fixtures only if a concrete gap remains. Keep engine mechanics frozen.
4. Preserve all prior changes, review any unresolved risks and consolidate test evidence and release notes. No deployment, live database changes or real season runs.

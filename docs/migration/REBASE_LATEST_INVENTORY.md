# Rebase onto latest Pi / T3Code — Step 1 inventory

Date: 2026-12-07. Lane: `weavra-rebase-latest`. Branch: `feat/rebase-latest-upstream` (local only).
Read-only inputs: all other branches and worktrees. Nothing outside this branch was modified.

## 1. Which Weavra state is ported

| Ref | SHA | Relation to `devlop` (`d73b3d1cb`) |
| --- | --- | --- |
| `devlop` = `origin/devlop` | `d73b3d1cb` | 9-27 pilot acceptance commit |
| `fix/workflow-guidance` | `778b10f22` | fully contained in `devlop` (0 ahead, 5 behind) |
| `feat/problem-cycle` | `c9068f961` | `devlop` + 2 commits (problem cycle) |
| `fix/core-reliability-20261106` (and its `-ci-*`, `-create`, `-ownership`, `-secrets`, `-settings` aliases, `hig/22-korean-surface`) | `bb118bc4c` | `devlop` + 194 commits; **contains `feat/problem-cycle`** (merge-base = `c9068f961`) and the merged HIG 01–22 work |
| `main` = `origin/main` | — | 190 commits behind `devlop`, 0 ahead (stale) |

Not contained in `bb118bc4c`:

| Ref | Unmerged commits | Disposition |
| --- | --- | --- |
| `feat/app-product-independence`, `feat/runtime-product-independence` (2026-09-21) | 1 + 3 | **Superseded.** The same scope landed through PR #4 (`8446e2f63` "feat: establish Weavra product independence", merge `928a4b86f`), which is in `bb118bc4c`; `docs/architecture/PRODUCT_INDEPENDENCE.md` and `HOSTED_SERVICE_DEPENDENCIES.md` are its result. Not ported separately. |
| `hig/02-foundations` | 4 (merge commits only) | Superseded: its `i18n/ko.ts` is ~4.9k lines behind `bb118bc4c`. |
| `hig/06-sidebar-status` | 11 (7 sidebar wrapping fixes, 3 files differ) | Not part of the integrated line; left out of the port, listed here as an open follow-up. |
| `hig-evidence/*`, `origin/hig-evidence/*` | evidence batches | Screenshot/evidence publication branches, not product code. Not ported. |

**Port source: `bb118bc4c`** — it is the newest coherent line: a strict descendant of `devlop` that already includes problem-cycle and the integrated HIG work, with no divergent product commits elsewhere except the superseded drafts and evidence branches above. `feat/rebase-latest-upstream` was fast-forwarded to it before any rebase work.

## 2. Upstream fork points (true baselines)

The consolidation snapshots `89d917c31` (Pi) and `8fdde3c57` (T3Code) were imports of the forks `kjg8619/pi@19184e38` and `kjg8619/t3code@f6ff0ae0`, which already contained Weavra code (`company-runtime`, `apps/server/src/weavra`). Diffing only against those snapshots would hide fork-era Weavra work, so the inventory diffs against the upstream fork points (merge-base of the fork SHA with the upstream release):

| Root | Upstream | Fork point | Fork commits on top | Target |
| --- | --- | --- | --- | --- |
| `runtime/pi` | earendil-works/pi | `f9bcd351d` (`v0.85.1-71`) | 121 | `v1.8.0` = `867444aa6` (2026-12-03), packages 1.8.0 |
| `app/t3code` | pingdotgg/t3code | `d6f291303` (2026-09-20, `v0.0.43-nightly.20260920.1990`) | 6 | `v0.1.14` = `c0eed7328` (server package reports 0.1.13) |

Weavra delta (fork point → `bb118bc4c`):

- `runtime/pi`: 474 files, +115,710 / −6,051. Full list: [`rebase-latest-pi-weavra-files.txt`](rebase-latest-pi-weavra-files.txt).
- `app/t3code`: 1,007 files, +93,767 / −44,350. Full list: [`rebase-latest-t3code-weavra-files.txt`](rebase-latest-t3code-weavra-files.txt).
- Root (outside both build roots): `scripts/**`, `docs/**`, `.github/workflows/ci.yml`, `AGENTS.md`, `NOTICE.md`, `README.md` — all Weavra-owned, unaffected by the base swap except where scripts reference build-root paths.

## 3. Weavra-owned code in `runtime/pi`

| Area | Files | Nature |
| --- | --- | --- |
| `packages/company-runtime/**` (src 123, test 119, bin, examples, README, package.json) | 247 added | **Weavra Runtime** (Kernel, workflow, policy, state, verifier, host bridge/control, launcher `bin/weavra`). Entirely ours; moves over as-is. |
| `packages/evals/{src,test,scripts}` | 26 added, 3 modified | Fitness corpus/harness and Weavra-vs-Pi benchmark |
| `packages/coding-agent/src` | 27 modified, 4 deleted | Product independence (identity, `weavra` CLI/home/env, version-check, self-update, session-share, package-manager CLI and startup UI removed), model-runtime credential commands, provider composer, interleaved-thinking fixes |
| `packages/coding-agent/test` | 23 added, 26 modified, 5 deleted | Tests for the above |
| `packages/coding-agent/docs` | 27 modified | Identity/branding text |
| `packages/ai/{src,test,scripts}` | 4 added, 20 modified | User-agent identity, provider fixes, catalog test isolation |
| Root `package.json`, lockfile, shrinkwrap, `install-lock`, all `packages/*/package.json` | modified | Workspace membership (company-runtime), publication disabled |
| `scripts/*.mjs` (release/publish/sync/announce) | ~20 modified, 2 added, 1 deleted | Publication disabled (`publication-unavailable`), lockfile gates |
| `docs/*.md` (19), `AGENTS.md`, `README.md`, `.pi/skills/release.md`, `.github/workflows/ci.yml` | added/modified | Weavra docs and CI |

Pi API used by Weavra code: only the public entry points of `@earendil-works/pi-coding-agent` (23 symbols, e.g. `createAgentSession`, `createAgentSessionServices`, `SessionManager`, `defineTool`, `ExtensionAPI`), `pi-ai` (21: faux provider, stores, `calculateCost`, …), `pi-telemetry` (6), `pi-tui` (10). In `v1.8.0` every one of these names is still exported except `Type` from `pi-ai` (the typebox re-export; import `typebox` directly). Signatures still need to be verified at port time. Weavra does not use the `client`, `protocol`, `server` or `session-backends` packages, which `v1.8.0` removed (it adds `codemode`, `durable`, `env`, `mcp`, `schema`).

## 4. Weavra-owned code in `app/t3code`

| Area | Files | Nature |
| --- | --- | --- |
| `apps/server/src/weavra/**` | 27 added | App side of the Runtime link (`RuntimeController`, `BridgeTransport`, `ControlTransport`, `FitnessReader`, task/setup services). Ours. |
| `packages/contracts/src/weavra*.ts` | 12 added | Duplicated wire schemas (kept duplicated per AGENTS.md) |
| `packages/client-runtime/src` | 12 added, 10 modified | Weavra task/state client glue |
| `apps/server/src` (other) | 12 added, 126 modified, 12 deleted | RPC registration, orchestration/persistence hooks, identity, removed cloud CLI token/relay/connect paths |
| `apps/web/src` | 53 added, 338 modified, 11 deleted | Weavra Settings panels and chat task UI, Korean i18n (`i18n/ko.ts`) and HIG fixes across components |
| `apps/mobile/**` | 57 added, ~98 modified, 20 deleted | Task list/draft screens, identity |
| `apps/desktop/**` | ~59 modified, 7 deleted | Electron identity, updater disabled, userData isolation |
| `apps/marketing/**` | 17 modified, 37 deleted | Inherited distribution/marketing removed |
| packaging, `scripts/*` (release/nightly/install/discord), `assets/*`, `docs/user/*`, `.env.example`, `AGENTS.md` | modified | Identity and disabled inherited distribution |

Product independence changes to keep on the new base (from PR #4 and later): Weavra identity/home (`WEAVRA_HOME`, `WEAVRA_APP_HOME`), canonical `weavra` CLI, no upstream self-update/release feed, no hosted telemetry/analytics by default, independent Electron userData, and disabled inherited publication.

## 5. Dry-run port risk

`git merge-tree --write-tree <target> <Weavra snapshot committed on the fork point>`; full list: [`rebase-latest-dryrun-conflicts.txt`](rebase-latest-dryrun-conflicts.txt).

| Root | Upstream churn since fork point | Conflicts |
| --- | --- | --- |
| `runtime/pi` → v1.8.0 | 6,528 files | **116** (87 content, 29 modify/delete) — mostly coding-agent docs/src/tests; `company-runtime` has none |
| `app/t3code` → v0.1.14 | ~40,900 files | **719** (532 content, 184 modify/delete, 3 add/add) — web 330, server 129, mobile 95, desktop 44 |

The App is the dominant risk: upstream `v0.1.14` deleted the server orchestration layer Weavra hooks into (`orchestration/decider.ts`, `projector.ts`, `Layers/OrchestrationEngine.ts`, `ProjectionPipeline.ts`, `CheckpointReactor.ts`, `ProviderCommandReactor.ts`, persistence event store, …) and split providers and source control into ~35 workspace packages. Porting means re-attaching the Weavra RPC/task integration to the new architecture rather than resolving text conflicts. The Runtime port is mechanical by comparison.

## 6. Port plan (Step 2)

1. Baseline commits: replace `runtime/pi` with the exact tracked tree of Pi `v1.8.0`, and `app/t3code` with T3Code `v0.1.14`, as two separate import commits with manifests and provenance, mirroring `89d917c31` / `8fdde3c57`.
2. Runtime port: 3-way apply of the Weavra delta (fork point → `bb118bc4c`) onto `v1.8.0`, resolve the 116 conflicts, adapt to API changes, regenerate the lockfile/shrinkwrap through npm.
3. App port: same 3-way apply; Weavra-only files carry over unchanged; integration points get re-implemented against the `v0.1.14` server/web architecture; identity and disabled-distribution changes reapplied.
4. Gates: `npm run check` and the company-runtime tests in `runtime/pi`; `node scripts/validate.mjs pi|t3`; the cross-boundary scripts; and the 9-27 pilot scenario from `docs/operations/LOCAL_TEAM_PILOT.md`, with real-model steps marked pending where credentials are required.

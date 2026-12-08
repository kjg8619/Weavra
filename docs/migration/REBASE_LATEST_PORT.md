# Rebase onto latest Pi / T3Code — port record

Companion to [REBASE_LATEST_INVENTORY](REBASE_LATEST_INVENTORY.md) (what Weavra owns) and [REBASE_LATEST_BASELINE](REBASE_LATEST_BASELINE.md) (the imported upstream trees). This page records how Weavra's code was carried onto the new bases and every non-mechanical decision.

## Method

Each build root was ported by a real 3-way merge in a scratch clone: the Weavra tree of `bb118bc4c` committed on its upstream fork point, merged into the upstream release tag. Weavra-only files carried over unchanged; conflicts were resolved by intent against the new upstream code, never by restoring deleted upstream code. The resolved tree replaced the build root in this repository on top of the baseline commit.

## runtime/pi (Pi v1.8.0)

116 conflicts (87 content, 29 modify/delete). `company-runtime` had none.

### Product independence re-applied

| Area | Upstream 1.8.0 | Weavra on 1.8.0 |
| --- | --- | --- |
| Identity | `pi` / `π`, version from package.json | `weavra` / `Weavra`, product version `development` (`config.ts`) |
| Home | `~/.pi/agent`, `PI_PACKAGE_DIR` | `<WEAVRA_HOME or ~/.weavra>/agent`, `WEAVRA_CODING_AGENT_DIR`, `WEAVRA_PACKAGE_DIR` |
| Self-update | npm/pnpm/yarn/bun, managed installs from `pi.dev/api/installer`, configured update command, Windows quarantine | removed; `weavra update` (self/all/pi/managed) refuses with source-checkout guidance; extension updates kept |
| Startup | version check against the upstream release feed, "What's New" product changelog, analytics opt-in dialog | removed; extension changelog notices (local files) kept |
| Sharing | `/share` to a Radius artifact (`radius.pi.dev`) or a gist viewed on `pi.dev/session` | `/share` explains that hosted sharing is unavailable; local `/export` |
| Bug reports | `/bug` uploads to `radius.pi.dev/v1/bug-reports` | `/bug` command removed; upload refuses without an explicitly configured `PI_RADIUS_GATEWAY` |
| Radius | built-in provider with a shipped catalog and default gateway `radius.pi.dev`; build-time catalog fetch | not built in; explicit gateway required; cached catalogs scoped to their gateway; no vendor catalog generated |
| Model catalogs | overlay from `pi.dev` by default (also for OpenRouter personalization) | no default catalog host; overlays only from an explicit `catalogBaseUrl`, cache scoped to its source |
| MCP OAuth | client metadata documents hosted at `pi.dev/oauth` | no hosted documents; `auto` registration uses dynamic client registration |
| User agent / attribution | `pi/<version>`, OpenRouter title `pi`, referer `pi.dev` | `weavra/<version>`, attribution `Weavra`, referer the Weavra repository (single source: `ai/src/utils/identity.ts`) |
| Publication | public npm packages, release/publish/announce scripts | every workspace package `private`, `prepublishOnly` and release scripts are publication stubs; model-catalog publication is validation-only |

`runtime/pi/LICENSE` is the upstream 1.8.0 file (copyright line changed upstream). `scripts/product-independence.test.mjs` now pins each nested LICENSE to its rebased baseline import commit and requires NOTICE.md to keep every original attribution line.

### API adaptations (Pi 1.8.0)

- Providers receive a `TranscriptContext`: the system prompt and tool declarations travel in a leading system message. `claude-sdk-transport.ts` reads them with `getInitialSystemMessage`/`getCurrentTools` and sends only the conversation as the prompt.
- `Agent.shouldStopAfterTurn` was removed; the Planner's per-answer Host decision uses `Agent.finishTurn` (`{ action: "end" }` to stop, `undefined` to keep normal scheduling).
- Tool-call arguments are `JsonObject`; tools run with an `ExtensionToolContext`; `ExtensionAPI.on` is a strict overload set; `TelemetrySpan` gained `addLink`.
- Package selection for build/lockstep gates (`scripts/release-packages.mjs`): non-private packages as upstream selects them, plus private buildable libraries, because Weavra marks every package private.

### Upstream tests changed or removed

- Tests that pinned upstream identity (`pi` user agent, `originator: pi`, pi.dev attribution) now pin Weavra's identity.
- Radius provider tests use an explicit gateway; the vendor-default and build-time catalog tests became "explicit gateway required", "no vendor catalog" and "unscoped cache ignored".
- Removed `ai/test/radius-thinking-replay-e2e.test.ts`: a paid end-to-end diagnosis of the vendor's hosted Radius service, inapplicable without a built-in Radius.
- `ai/test/context-overflow.test.ts`: the e2e case now uses `mistralai/mistral-large-2512`, the id its title names; the bare id no longer exists in the generated catalog.

### Model profile router (step 3)

`company-runtime/src/model-profile-router.ts` resolves the active model through its family/version chain and cascades neutral work rules (default, Claude, GPT, Gemini, DeepSeek). The chain-resolution idea follows pi-eni's model router (MIT); no pi-eni code, "spells", persona or jailbreak text is used.

- Chain: `anthropic/claude-opus-5-5` -> `claude-opus-5-5`, `claude-opus-5`, `claude-opus`, `claude` (gateway prefix, `:variant`, dated/`latest`/`preview` suffixes dropped). Rules cascade from the most general match to the most specific, field by field.
- Rules: a default work prompt for every model; Claude (minimal changes), GPT (stated assumptions, thinking `medium`), Gemini (exact formats, temperature 1.0 as Google recommends for Gemini 3), DeepSeek (short answers, temperature 0.0 as DeepSeek recommends for coding). A thinking level applies only to reasoning models; a temperature is dropped while thinking is on.
- Wiring (`registerModelProfileRouter`, registered by the extension's default export):
  - `before_agent_start` appends the prompt addition to the system prompt.
  - `model_select` sets the thinking level when the user selects or cycles to a model; a session `restore` keeps the user's saved level.
  - `before_provider_request` sets the temperature in the provider body when the request has none: top-level for Anthropic/OpenAI/Azure/Codex/Mistral bodies, `config.temperature` for Google GenAI/Vertex; other APIs are left unchanged.
- Tests: `company-runtime/test/model-profile-router.test.ts` (chain resolution, cascade, reasoning/temperature rules, payload placement, hook wiring); `extension.test.ts` counts the three added handlers.

### Runtime test fixes

- Restored plain Home/End as Graph viewer defaults alongside Ctrl+Home/End. Pi 1.8 moved its global viewport defaults to Ctrl+Home/End; the Graph still honors explicit user bindings.
- The Planner's invocation counts were already correct. The transcript tests now expect Pi 1.8's leading system message; SDK worker tests also read tool declarations from that transcript. Real session fixtures now persist a user message through `SessionManager` instead of writing a header into a directory Pi creates lazily. Launcher and worktree subprocess fixtures declare the same ESM module type as the real runtime; the worktree fixture keeps the fake coding-agent executable in its separate CommonJS package scope.
- Trust-baseline tests now follow the active product workflow and the runtime validator, not the nested upstream workflow. Runtime CI hydrates ignored model data, builds committed code via `build:offline`, and always runs the tracked-source guard. The validator checks without writes first and retains the checked Pi 1.8 install lock in place of the removed shrinkwrap gate. The archive test reads the coding-agent version from the same `HEAD` it archives and still requires the launcher and standalone package layout.
- The documentation eval verifies the `<docs>` section instead of matching the upstream Pi heading, and its environment override now uses the same agent-directory key as the runtime.

| Coding-agent test | Adaptation |
| --- | --- |
| `package-command-paths.test.ts` | Replaced 19 upstream self-update/installer cases with 11 refusal routes from old Weavra, checking guidance and no settings, network or install process. Kept extension, package and model update tests. |
| `session-share.test.ts` | Replaced 4 hosted gist/Radius cases with 2 old Weavra refusal cases. Restored refusal of `/share` with an argument so it cannot fall through into the prompt. Local export is unchanged. |
| `radius.test.ts`, `auth-login.test.ts`, `auth-logout.test.ts` | Replaced 3 implicit Radius provider cases with 2 explicit product-boundary cases; kept direct gateway support and other local auth behavior. The 3 Radius MCP login cases now cover explicit selection, collision handling and no default server. Logout distinguishes an unconfigured provider from a stored legacy credential. |
| `mcp-oauth-refresh.test.ts` | Replaced 5 vendor-hosted document cases with 4 checks for dynamic registration, refusal and preservation of stored credentials. The application rejects forced document registration before the SDK can discard credentials. Other OAuth mechanisms are unchanged. |
| `interactive-mode-extension-changelog.test.ts` | Updated 2 tests for removed upstream “What's New” notices, retaining transformation of local extension notices. |
| `sdk-client-identity.test.ts`, `system-prompt.test.ts`, `mcp-command.test.ts` | Updated stale Pi product strings and attribution; retained the same behavior checks. |

Validation used isolated `HOME` and `TMPDIR` under `~/.cache/dori-scratch/weavra-rebase-latest/`, with no provider credentials and `PI_NO_LOCAL_LLM=1`. Logs are named `runtime-fix-*.log`.

| Directory and command | Result |
| --- | --- |
| `runtime/pi`: `npm run check` | Exit 0, including both typechecks and the generated coding-agent install-lock check. |
| `runtime/pi`: `npm run build:offline` | Exit 0. |
| `runtime/pi`: `npm run test:scripts` | 71 passed, 0 failed in the isolated environment. |
| `runtime/pi`: `bash ./test.sh` (AI workspace result) | 2,092 passed, 10 failed, 896 skipped by the existing no-credentials/local-LLM gates. The separate unisolated AI log is not evidence. |
| Repo root: `node --test scripts/*.test.mjs` | 5 passed, 0 failed after the archive fix and the app agent's independent publication-guard fix. |
| `runtime/pi/packages/company-runtime`: `node ../../node_modules/vitest/dist/cli.js --run test/host-planner.test.ts test/graph-view.test.ts test/launcher-home.test.ts` | 161 passed. The separate `test/launcher.test.ts test/trust-baseline.test.ts` run passed 23. |
| `runtime/pi/packages/company-runtime`: `npm test -- --maxWorkers=4` | Exit 0: 2,647 passed, 1 existing skip. Includes the worktree suite and the LSP, workspace and Host-binding cases that were sensitive to concurrent load. |
| `runtime/pi/packages/coding-agent`: `node ../../node_modules/vitest/dist/cli.js --run --reporter=default test/session-share.test.ts test/radius.test.ts` | 7 passed. |
| `runtime/pi/packages/coding-agent`: `node ../../node_modules/vitest/dist/cli.js --run --reporter=default test/mcp-oauth-refresh.test.ts test/sdk-client-identity.test.ts test/suite/company-runtime-agent.test.ts` | 119 passed. |
| `runtime/pi/packages/coding-agent`: `npm test -- --reporter=default` | Post-fix run: 3,868 passed, 8 failed, 53 skipped. Seven failures match pristine under this scratch path; one faux fitness corpus exceeded its test deadline. |
| `runtime/pi/packages/evals`: `node ../../node_modules/vitest/dist/cli.js --run --config vitest.test.config.ts test/harness.test.ts` | 15 passed. |
| `runtime/pi/packages/evals`: `npm test`; `npm test -- --testTimeout=30000` | Default run: 173 passed and the context A/B test hit its 5 s runner deadline. With a 30 s runner deadline: 174 passed. No assertions or committed timeout settings changed. |
| `runtime/pi`: `npm run test --workspace packages/durable --workspace packages/env --workspace packages/evals --workspace packages/mcp --workspace packages/schema --workspace packages/telemetry --workspace packages/tui` with the `test.sh` environment | Durable: 2,122 passed, 2 failed, 4 skipped. Env: 165 passed, 3 skipped. MCP: 199 passed. Schema: 8,744 passed, 9 expected failures, 2 skipped. Telemetry: 52 passed. TUI: 1,376 passed. Eval results were superseded by the post-fix runs. |
| `runtime/pi/packages/durable`, with the `test.sh` environment: `PI_DURABLE_DOCUMENT_RETENTION_MS=0 node ../../node_modules/vitest/dist/cli.js --run`; `npm run test:store`; `npm run test:workers` | Retention-zero: same 2,122 passed, 2 SQLite failures and 4 skips. Store: 555 passed, 5 skipped. Workers: 42 passed. |

| Remaining or transient failure | Classification and evidence |
| --- | --- |
| Runtime scripts: valid coding-agent package, undeclared SDK import, wiring multiple direct packages, installing a sole direct dependency | Environment-dependent: `npm_config_allow_scripts=omo-ai npm run test:scripts` reproduces all four `EALLOWSCRIPTS` failures on Weavra (67 passed) and pristine Pi `867444aa6` (62 passed). Without the setting, all 71 Weavra and 66 pristine script tests pass. |
| AI: `qwen-token-plan-models.test.ts` (10) | Pre-existing upstream: after pristine `npm run hydrate:model-data`, `node ../../node_modules/vitest/dist/cli.js --run test/qwen-token-plan-models.test.ts` returns the same 10 failures (110 pass), for removed model IDs in the two Qwen Token Plan catalogs. |
| Chord: `store/engine`, `store/export`, `host/list-cost`, `host/named-query` (5) | Pre-existing upstream on Node 26.12.1: focused Vitest runs of the same four files on both trees yield the same extra SQLite compilation counts (79 pass, 5 fail). |
| Durable: `sqlite-storage.test.ts`, `store-storage.test.ts` (2) | Pre-existing upstream on Node 26.12.1: `node ../../node_modules/vitest/dist/cli.js --run test/sqlite-storage.test.ts test/store-storage.test.ts` yields 165 passes and the same two extra SQLite compilation counts on both trees (4 and 5 compilations, respectively, instead of zero). |
| Chord: plugin watcher for a newly created directory; no build after closure during discovery | Timing-dependent: each timed out in a full run and passed by test name alone on both Weavra and pristine. |
| Coding-agent: `package-command-paths` (1), `package-manager` (2), `project-trust-saved-decision` (2), `trust-manager` (2) | Environment-dependent. Running those four files with `node ../../node_modules/vitest/dist/cli.js --run --reporter=default` yields the same seven failures on Weavra (182 passed) and pristine (190 passed). Scratch projects sit beneath the real home’s `.agents/skills`, but the test `HOME` is another directory, so the ancestor skills are treated as project resources. |
| Coding-agent: `agent-session-queued-images` (1), `read-streaming` (2) | Failed in the concurrent suite; focused `node ../../node_modules/vitest/dist/cli.js --run --reporter=default test/agent-session-queued-images.test.ts test/read-streaming.test.ts` passed all 11 tests on pristine, and both files reported green in the focused Weavra run. |
| Coding-agent: faux fitness full-corpus case and two calibration cases | Timing-dependent. The aggregate run hit 30 s in three cases. The two calibration cases passed in the dedicated coding-agent suite; the full-corpus case passed unchanged in 23.2 s with `node ../../node_modules/vitest/dist/cli.js --run --reporter=default test/suite/company-runtime-fitness.test.ts -t "executes the complete good corpus"`. |
| Evals: `weavra-context-ab.test.ts` | Timing-dependent. The default run hit 5 s; `node ../../node_modules/vitest/dist/cli.js --run --config vitest.test.config.ts test/weavra-context-ab.test.ts --testTimeout=30000` passed in 7.2 s, with unchanged assertions and runtime deadlines. |

## App port (in progress)

- The shell, core, and web scratch tracks share upstream `c0eed7328`; its tree matches `5b3738708:app/t3code` exactly. The existing patches were applied uncommitted to the target, limiting the web patch to `apps/web` so the core track supplies the shared contract edits. The imported changes include shell identity and distribution stubs, web identity and run observation, and the server bridge and shared contracts. This does not finish the task control, web task UI, or mobile task port.
- Restored the server manifest's `private: true` guard in the target worktree. It blocks publication even when npm lifecycle hooks are bypassed.
- The server CLI now identifies itself as `weavra-server`, reports the Weavra product version, no longer offers to install the inherited launcher, and refuses self-update with source-checkout guidance.
- Task control remains unwired. Weavra's durable checkout generation remains authoritative; the v2 process-local workspace reservations do not replace its checks at command admission and queued effect execution. The app now has a transactional task/ownership transition port; coordinator and effect-worker integration remain open.

| Checkout | Command | Result |
| --- | --- | --- |
| Pristine `wt-app-core-pristine` | `node "$HOME/.local/share/vite-plus/package_manager/pnpm/11.10.0/pnpm/bin/pnpm.mjs" with current install --frozen-lockfile --store-dir "$HOME/.cache/dori-scratch/weavra-rebase-latest/pnpm-store"` | Exit 0, pnpm 11.10.0, all 54 projects using an existing dependency cache. Node 26.12.1 warns against the 26.13.1 engine pin. See `app-port-gates/pristine-install-explicit-pnpm11.log` under the scratch root. |
| Combined `app/t3code` | Same frozen install invocation | Exit 0, pnpm 11.10.0, all 54 projects, same engine warning. See `app-port-gates/combined-install.log`. |
| Pristine `wt-app-core-pristine` | pnpm 11.10.0 `with current run typecheck`, `lint`, `fmt:check`, `knip` | Typecheck exit 0 (44/44 tasks); lint and format exit 0; Knip exit 1 with unused dependency/catalog diagnostics. See `app-port-gates/pristine-*.log`. |
| Combined `app/t3code/apps/server` | `../../node_modules/.bin/vp test run src/persistence/Migrations/131_WeavraTasks.test.ts` | Exit 0, 3 passed after giving the ownership regression a separate SQLite fixture. The regression checks that a stale ownership generation rolls back the task revision. See `app-port-gates/task-persistence-isolated.log`. |
| Combined `app/t3code/apps/server` | `../../node_modules/.bin/vp test run src/weavra src/persistence/Migrations/131_WeavraTasks.test.ts` | Exit 0, 118 passed in 8 files. |
| Combined `app/t3code` | `pnpm with current run typecheck`, `lint`, `fmt:check` | Exit 0 for each on the imported-track and storage changes (44/44 typecheck tasks); the CLI edit came later. See `port-*-recheck.log`. |
| Combined `app/t3code/apps/server` | `node src/bin.ts --help`; `node src/bin.ts --version`; `node src/bin.ts update` | Exit 0 / 0 / 1, respectively. `update` refused with source-checkout guidance. See `port-server-cli-explicit.log`. |
| Combined / pristine | `pnpm with current run build` | Both exit 0 (10/10 tasks). See `port-build.log` and `upstream-build.log`. |
| Combined / pristine | `pnpm with current --filter @t3tools/contracts test` | Both exit 0; 268 / 112 passed. |
| Combined / pristine | `pnpm with current --filter @t3tools/client-runtime test` | Both exit 1; 1,436 passed and 2 failed / 1,430 passed and 3 failed. Relay HTTP authorization refresh and custom snooze presets fail on both trees. The working-duration label case failed only on pristine in these runs. |
| Combined / pristine | `pnpm with current --filter @t3tools/desktop test` | Both exit 1; 618 / 616 passed, 1 failed and 20 skipped by the suite on each tree. The same slow startup case in `DesktopBackendManager.test.ts` fails on both. |
| Combined / pristine | `pnpm with current --filter @t3tools/web exec vp test run --project unit` | Both exit 1; 3,335 / 3,326 passed, 1 failed on each tree (the verified VSIX download in `openVsxThemes.test.ts`). |
| Weavra repo root, after the manifest guard | `node --test scripts/*.test.mjs` | Exit 1, 4 passed, 1 failed. The publication regression passed: 21 `EPRIVATE` refusals, no publication requests. The archive test still passes `--version 0.85.1` to the Pi source archive script against a `HEAD` that reports `1.8.0`; the same invocation from `runtime/pi` returned exit 1 with the version mismatch. See `app-port-gates/root-after-publication-guard.log`. This is a root/Pi test mismatch, not a failure attributed to pristine T3Code. Rerun after integration. |
| Weavra repo root, after combining the tracks | `node --test scripts/*.test.mjs` | Exit 1, 4 passed, 1 failed. The archive and publication tests passed; the actual Pi CLI test timed out during `get_state` (SIGTERM) while other gates were running. See `root-after-track-integration.log`; rerun without concurrent suites. |
| Weavra repo root, later rerun | `node --test scripts/*.test.mjs` | Exit 0, 5 passed, including the archive and publication regressions. See `root-publication-recheck.log`. |
| Combined `app/t3code/apps/server` | `../../node_modules/.bin/vp test run src/environment/ServerEnvironment.test.ts src/cli/deferredImports.test.ts src/cloud/selfUpdate.test.ts` | Exit 0, 24 passed. The production server uses a source-only update layer and does not advertise upstream installation or update capabilities. See `port-source-only-recheck.log`. |
| Combined / pristine | `pnpm with current --filter t3 test` | Both stopped at the harness deadline without final counts. Both logged a failure in `GitVcsDriverCore.test.ts`; incomplete results cannot establish parity for the other server cases. |

App suite logs are under `app-port-gates/` in the scratch root (`port-*.log` and `upstream-*.log`). The combined app pins pnpm 11.10.0 and passed the frozen install. Full server results, a clean final static-gate pass, and final verification after the remaining port are still open.

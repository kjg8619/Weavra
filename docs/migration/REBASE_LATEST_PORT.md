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

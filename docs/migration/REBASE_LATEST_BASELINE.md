# Latest upstream baselines (rebase 2026-12)

Import strategy: exact tracked snapshot of an upstream release tag, one commit per build root; no upstream Git history is merged. Weavra's own code is ported in later commits (see [REBASE_LATEST_INVENTORY](REBASE_LATEST_INVENTORY.md)). These baselines replace, for the rebased line only, the 2026-09 baselines in [SPLIT_REPOSITORY_BASELINE](SPLIT_REPOSITORY_BASELINE.md), which remain the historical record.

## Pi

- Source: https://github.com/earendil-works/pi, tag `v1.8.0`, commit `867444aa64f64a5dd69efe74a620530fa5fd37ea` (2026-12-03); packages version 1.8.0.
- Tree: `2e6c7425587fe76294f51d18db4baa7a5270fd24`, 6,540 entries; the imported `runtime/pi` tree hash is identical (checked with `git write-tree --prefix=runtime/pi/`).
- Manifest: [pi-1.8.0-source-manifest.txt](pi-1.8.0-source-manifest.txt).
- Previous fork point of the Weavra runtime: `f9bcd351dc3cedf989bc5fc0f8aa012db5737df2` (v0.85.1-71).
- License: nested `runtime/pi/LICENSE` and third-party notices apply.

## T3Code

- Source: https://github.com/pingdotgg/t3code, tag `v0.1.14`, commit `c0eed7328db2609e5a535be704e90638aef1c111` (release 2026-12-05); `apps/server` package reports 0.1.13.
- Tree: `0ce9fe911afa646c71680a494c585dedffae85a7`, 34,841 entries (34,839 blobs + 2 gitlinks under `.repos/alchemy-effect/submodules/`, recorded as gitlinks exactly as upstream; their contents are not vendored). The imported `app/t3code` tree hash is identical.
- Manifest: [t3code-0.1.14-source-manifest.txt](t3code-0.1.14-source-manifest.txt).
- Toolchain declared by upstream: Node `26.13.1`, `pnpm@12.14.0` (the previous baseline used pnpm 11).
- Previous fork point of the Weavra app: `d6f291303ddc0c9a14f570266a4d9eff6d431593` (2026-09-20).
- License: nested `app/t3code/LICENSE` and third-party notices apply.

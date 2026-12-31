# Notes for Claude

## Documentation

The project's documentation is in `docs/`
(https://github.com/firsttris/ccu-addon-mui/tree/main/docs). Read what
touches the change before starting: `entwicklung.md` for commands,
conventions and how to add a message, a tile or a text, `architektur.md`
for how app and server are built, `protokoll.md` for the messages between
them, `tests.md` for the tests and the fake CCU.

`docs/` is also the website (built by `website/`): as much as needed, as
little as possible. Start page and overview exist in German and in
`docs/en/`, changed together. Every Markdown change: skill `docs-review`.

## Reference implementation: OpenCCU

Base every CCU feature on how the original WebUI does it, taken from the
OpenCCU sources, not from memory:

- https://github.com/OpenCCU/OpenCCU: the patched WebUI files
  (`buildroot-external/package/openccu-base/rootfs-patches/*/rootfs/www/...`)
- https://github.com/OpenCCU/OpenCCU-Base: the complete WebUI
  (`www/webui/webui.js`, `www/config/easymodes/**`, `www/rega/esp/controls/*.fn`)

Clone them shallowly (`git clone --depth 1`) and look up datapoint names,
enum values, ReGa scripts and XML-RPC calls there. Name the source file in
comments and commit messages where it settles a detail (e.g. "as in the
WebUI's door_opener.fn").

## Reference implementation: openccu-lite

The same for the openccu-lite build: base it on the sources, not on memory.

- https://git.openccu-lite.de/openccu-lite/openccu-lite: the system around it
  (`docs/porting-from-rega.md`, `docs/addons.md`, `docs/known-issues.md`)
- https://git.openccu-lite.de/openccu-lite/occulited: the APIs MUI talks to, meta,
  lite-rpc, system and auth (`docs/meta-api.md`, `docs/meta-format.md`,
  `docs/system-api.md`, `docs/manifest-format.md`, and as specifications
  `docs/openapi.json`, `docs/asyncapi.json`, `docs/lite-rpc-methods.json`)

Clone them shallowly as well and look up endpoints, fields, scopes and event
kinds there; name the source file where it settles a detail.

## Pull requests

One feature per PR, and each PR carries only its own commits: every change
gets a new branch, fresh from the current `main`
(`git fetch origin main && git checkout -b claude/<topic> origin/main`),
and the PR is opened from it. Don't reuse a branch whose PR is merged, and
never merge `main` into a branch; if `main` moves on, rebase onto it.

A PR from someone else: review it, put our fixes on top, keep them the
author.

1. Branch from their head, not from `main`
   (`git fetch origin pull/<n>/head && git checkout -b claude/<topic> FETCH_HEAD`).
   Their commits stay untouched (no rebase, amend or squash); ours follow.
2. Open our PR from it and run the TDD review on it (skill `tdd-review`).
3. Merge with a merge commit, never squash or rebase: only then do their
   commits reach `main` with their hashes, so GitHub marks their PR as
   merged.
4. Thank them in their PR.

## Language

Commit messages, pull requests and the docs in German; comments and
identifiers in the code in English. The app's texts go in both
`messages/de.json` and `messages/en.json`.

## With every change

Update what the change affects, in the same PR, and only that:

- the tests: unit, Go, E2E or stack tests for what changed, the fake CCU
  (`go-server/pkg/fakeccu`, `fixtures/`) when the server talks to the CCU
  in a new way;
- the docs in `docs/` that describe it;
- the README (`README.md`) when a feature a user sees
  is added, changed or removed.

## Code style

Functional, not object-oriented: pure functions (data in, data out),
function tables instead of long `switch`es, no classes, no new interfaces
where passing a function will do. TypeScript: hooks and function
components.

- A file does one thing; split by domain once it grows past ~400 lines,
  a component or function past ~150 (Go: ~70).
- Pure logic goes next to its component in a `*Model.ts` with unit
  tests; hooks in `use*.ts`.
- Code only the CCU needs goes in files with `//go:build !lite`; shared
  files reach the ReGa through `rega_ccu.go`/`rega_lite.go`.
- A refactor changes no behavior. Prove it: a sorted line diff for moves,
  the markup or screenshots before and after for components
  (`visual.spec.ts`, or a temporary snapshot test with fixed data and time).
- Biome, `tsc`, `staticcheck` (both builds) and the tests stay green;
  a `biome-ignore` says why the code is right as it is.

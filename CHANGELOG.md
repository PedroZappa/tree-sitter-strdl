# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [3.0.2] - 2026-12-28

### Fixed

- npm publication reliability: the direct npm fallback job now assembles platform prebuilds from the workflow's matrix artifacts (generating a local N-API prebuild when needed) so `tree-sitter-strudel@3.0.2` ships native prebuilds for `--ignore-scripts` consumers. No parser, CST, query, or ABI changes relative to `3.0.0`.

## [3.0.1] - 2026-12-28

### Fixed

- Publication reliability: added direct npm and PyPI fallback publish jobs to `.github/workflows/publish.yml` for GitHub-hosted `macos-15` runner acquisition failures that blocked the upstream `tree-sitter/workflows` binary matrices. No parser, CST, query, or ABI changes relative to `3.0.0`.

## [3.0.0] - 2026-12-28

### Added

- Host JavaScript expressions now support `%` modulo, `&&` logical AND, `||` logical OR, `??` nullish coalescing, compound assignment operators (`=`, `+=`, `-=`, `*=`, `/=`, `%=`, `&&=`, `||=`, `??=`), optional calls (`fn?.(...)`), and Unicode identifiers (`ID_Start`/`ID_Continue`, including `$`, `_`, ZWNJ and ZWJ). Operator precedence follows ECMAScript (`* / %` > `+ -` > comparison > `&&` > `||`/`??` > ternary > assignment), with left associativity.
- Official highlight queries capture the new operators with `@operator`.

### Changed

- **Breaking public syntax-tree API change:** `assignment_expression` now exposes a required anonymous `operator` field on every assignment node, including previously valid `x = y` forms. `binary_expression.operator` adds `%`, `&&`, `??` and `||`, and the anonymous token list adds the logical, nullish, modulo and compound-assignment operators. No named node types or other field names changed.
- **Migration:** consumers that construct or compare assignment trees must account for the `operator` field, and consumers that enumerate operator tokens or highlight captures must include the new tokens. Match assignment nodes by fields rather than fixed child positions. Per [compatibility policy](docs/compatibility.md#breaking-change-policy-for-cst-and-queries), adding a field to previously valid trees is a major change; downstream pins must be bumped deliberately with parser, corpus, query and compatibility revalidation.
- Optional `?.` is scoped to `call_expression` rather than shared `arguments`, so `new_expression.arguments` never contains `?.`. ECMAScript early errors for unparenthesized `??`/`||` or `??`/`&&` mixtures and optional chaining directly after `new Foo` are not enforced; the grammar accepts these permissively for editor recovery.
- Release workflows now pin `tree-sitter/workflows` reusable workflows to commit `ae8b0ffd` with `generate: false`, validate `vMAJOR.MINOR.PATCH` tag/version equality and the full CI gate before publication, and narrow job permissions. Local generator checks assert Tree-sitter CLI `0.27.3`.

## [2.2.1] - 2026-12-22

### Fixed

- Regenerated `src/tree_sitter/array.h` with Tree-sitter CLI 0.27.3 and pinned `tree-sitter-cli` to 0.27.3 so `tree-sitter generate` in the crates publication workflow no longer leaves an uncommitted header change that blocks `cargo publish`.

## [2.2.0] - 2026-12-22

### Added

- Mini-notation now recognizes upstream seg and sequenced Euclidean forms: `mini_euclidean` accepts `(p)`, `(p,s)`, and `(p,s,r)` with optional commas and sequence-valued parameters such as `bd(3 5,8 16)`. Single-parameter `(p)` forms expose `pulse` with no `step` field, preserving a syntax-only CST rather than encoding upstream's `seg` runtime semantics.

### Changed

- Refreshed the pinned upstream `uzu/strudel` reference from `98b71bcb` to `5ae98ffd`. `src/node-types.json` now marks `mini_euclidean.step` optional and includes `mini_sequence` in the `pulse`, `step`, and `rotation` field unions.
- Removed six mini-notation GLR conflict declarations that are no longer required after restructuring the Euclidean argument rule.
- Aligned project license declarations from `AGPL-3.0-only` to `AGPL-3.0-or-later` to match the `LICENSE` text and upstream `@strudel/mini`.

## [2.1.1] - 2026-12-04

### Fixed

- `@function.method` now captures only the property identifier of a method callee instead of the whole `(member_expression)`. Method names keep `@function.method` through priority 110 while the generic `@property` capture remains available, and nested strings in chains such as `note("c4 e4 g4").s("sawtooth")` keep their own `@string` and mini-notation captures.
- The highlight determinism check now accepts a same-range overlap only when the competing patterns have a unique highest query priority; ambiguous equal-priority overlaps still fail.

## [2.1.0] - 2026-12-02

### Added

- Mini-notation is now parsed structurally inside double-quoted strings and untagged template literals. Steps, rests, subsequences, slow sequences, polymeters, stacks, choices, feet, postfix operators, Euclidean rhythms, tail/list, and range syntax have explicit `mini_*` nodes and documented fields.
- Substitution-free untagged templates are fully parsed as mini patterns. Templates containing `${...}` expose static `template_chars` chunks and `template_substitution` fields without inventing mini structure across substitution boundaries. Raw JavaScript escapes are preserved without decoding.
- Official highlight queries gained seven `@mini.*` captures plus `@number` for numeric mini operands. Field-based probe queries validate the public node and field contract.
- Added mixed JavaScript/mini integration and malformed-input recovery corpus cases, mini-focused incremental edit sequences, and six deterministic mini benchmark fixtures with refreshed performance baselines and budgets.

### Changed

- Recognized literals expose their mini structure through a single `pattern: (mini_pattern)` field, replacing the earlier flat template element list. This is a public syntax-tree API change documented in `docs/mini-notation.md`.
- Removed the stale `*.wasm` entry from published package files to match the documented package contract and the tarball-install check.

### Fixed

- Restored `mini_euclidean`, `mini_tail`, and `mini_range` to the reachable grammar. They had become unreachable after an earlier refactor, so `(p,s,r?)`, `:`, and `..` were parsed as ordinary steps instead of dedicated nodes.
- Restored `(`/`)`/`:` step-character exclusions and a dedicated `..` range token so Euclidean, tail, and range forms parse correctly while feet separators remain stable.

## [2.0.3] - 2026-11-28

### Added

- Tidal-style `--` line comments are now recognized as `comment` nodes alongside JavaScript `//` and `/* ... */` comments requested by editor users. This is an additive parser extension; Strudel runtime syntax remains JavaScript-style comments.

### Fixed

- Comment markers inside quoted strings and template text no longer steal literal content. String- and template-character tokens now have higher lexical precedence than comment tokens, while `${...}` substitutions still parse inside templates.
- Malformed text after a `--` comment no longer produces cascading errors or breaks subsequent highlighting.
- CI/publish `test-tarball-install`: allow npm to fetch uncached dependencies in clean consumers so tag-triggered publication is not blocked by an empty npm cache.

## [2.0.2] - 2026-11-26

### Fixed

- Release publishing: removed the unsupported `attestations` input from the upstream GitHub release workflow. It caused every tag-triggered `Publish packages` run to fail at startup before the GitHub release, npm, crates.io, or PyPI jobs could start.
- Release publishing: pass the correct `tree-sitter-strudel` package name to the npm, crates.io, and PyPI reusable workflows so their environment links point at the published artifacts.

## [2.0.1] - 2026-11-26

### Fixed

- CI/publish `test-generated-runtime`: allow network installs in the generated-runtime check script (removed forced offline npm install) so `node-addon-api` and related deps can be fetched when not present in a restricted cache.

## [2.0.0] - 2026-11-26

### Added

- Changelog and release notes maintenance guidance for the project.
- Documentation for Phase 8 procedures, including build/generation, testing, benchmarking, contribution workflow, and CI validation coverage.
- Release workflow gates that verify generated artifacts and package contents before publication jobs run.

### Changed

- Documentation, roadmap, and release process verified/documented for Phase 8 readiness (tag-only publishing, publish gates, changelog process).

## [1.4.0] - 2025-11-25

### Changed

- Phase 4 closeout updates for error recovery and incremental parsing verification.

## [1.3.0] - 2025-11-25

### Changed

- Phase 3 language coverage refactor and grammar/CST updates recorded in project documentation.

## [1.2.0] - 2025-11-25

### Changed

- Phase 1 repository audit documentation and baseline tracking updates.

## [1.1.8] - 2025-11-25

### Changed

- Release packaging and publishing workflow updates.

## [1.1.7] - 2025-11-25

### Changed

- Publishing workflow generation and release automation updates.

## [1.1.6] - 2025-11-25

### Changed

- Publishing workflow generation and release automation updates.

## [1.1.5] - 2025-11-25

### Changed

- Publishing workflow generation and release automation updates.

## [1.1.4] - 2025-11-25

### Changed

- Publishing workflow generation updates.

## [1.1.3] - 2025-11-25

### Changed

- Publishing workflow generation updates.

## [1.1.2] - 2025-11-25

### Changed

- Publishing workflow generation updates.

## [1.1.1] - 2025-11-25

### Changed

- Release metadata and packaging updates.

## [1.1.0] - 2025-11-25

### Added

- Initial 1.1 release line updates.

## [1.0.1] - 2025-11-25

### Changed

- Stopped committing generated parser artifacts in normal workflows.

## [1.0.0] - 2025-11-25

### Added

- Initial release.

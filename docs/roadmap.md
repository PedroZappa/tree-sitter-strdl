# Implementation roadmap

This is the active roadmap for integrating mini-notation into the main Tree-sitter Strudel grammar. Completed Phases 1–8 of the original roadmap are preserved in [roadmap-archive-2026-11-30.md](roadmap-archive-2026-11-30.md).

## Status rules

- `- [ ]` means the item has not been verified as complete.
- `- [x]` means the item is complete and has evidence in a commit, issue, pull request, test output, linked document, or this roadmap's verification log.
- Check an item only after its acceptance criteria are met.
- Update this file in the same change that completes an item.
- Record verification notes beneath completed phases when useful.
- Deliberate deferrals belong under **Deferred work**, with a reason and a revisit trigger.
- No item is pre-checked merely because work has started.
- Do not implement mini-notation changes until the decision gates below are answered and implementation is explicitly approved.

## Current position

- [x] Phase 0 upstream research was completed on 2026-11-30 and the review-ready report was delivered in the working session.
- [x] The authoritative specification, `docs/spec-mini-notation.md`, was read in full.
- [x] The original Phases 1–8 roadmap and verification evidence were archived without deletion.
- [x] All eight Phase 0 decision gates were answered on 2026-11-30.
- [x] Implementation was explicitly approved on 2026-11-30 under the eight answered decision gates.

No grammar, generated parser, query, test, benchmark, binding, or package file was changed for Phase 0 research. The only current documentation changes are this roadmap and the archived roadmap.

### Compatibility target

Pinned upstream reference: `uzu/strudel` `main`, commit `5ae98ffd7643cfd28148e4712f7147e044999daa` (2026-12-21T19:46:58+01:00).

- Parser source: `packages/mini/krill.pegjs`.
- Generated upstream parser: `packages/mini/krill-parser.js`.
- Evaluator: `packages/mini/mini.mjs`.
- Upstream tests: `packages/mini/test/mini.test.mjs`.
- Official syntax documentation: `website/src/pages/learn/mini-notation.mdx`.
- Recognition/transpilation: `packages/transpiler/plugin-mini.mjs` and `packages/transpiler/test/transpiler.test.mjs`.
- Core string-parser hook: `packages/core/pattern.mjs`.
- `@strudel/mini` version at the pinned commit: `1.2.6`.
- Local tooling baseline: Tree-sitter CLI `0.27.3` (pinned for `3.0.2`),
  runtime `tree-sitter@^0.25.0`, parser ABI 15.

All upstream URLs are rooted at:

`https://codeberg.org/uzu/strudel/src/commit/5ae98ffd7643cfd28148e4712f7147e044999daa/`

## Decision gates

These are answered one at a time. An answer here records a review decision; it does not authorize implementation by itself.

| #   | Decision            | Recommendation                                                                                                                                                                                                                    | Status              | Answer                                                                                                          |
| --- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- | --------------------------------------------------------------------------------------------------------------- |
| 1   | Recognition policy  | Upstream-faithful delimiter-based recognition: double-quoted strings and untagged templates become patterns; single-quoted strings and tagged templates remain ordinary JavaScript. Do not hardcode `s`, `sound`, `note`, or `n`. | Answered 2026-11-30 | Upstream-faithful delimiter-based recognition.                                                                  |
| 2   | Node naming         | Use `mini_slow_sequence` for `<...>` and `mini_choice` for `\|`; do not overload one generic “alternation” node.                                                                                                                  | Answered 2026-11-30 | Separate syntax nodes: `mini_slow_sequence` and `mini_choice`.                                                  |
| 3   | Experimental syntax | Defer the experimental Haskellish parser, `cat`, `setcps`, `setbpm`, `hush`, `tidal`, and mondo notation from the initial release.                                                                                                | Answered 2026-11-30 | Defer all experimental and separate embedded syntax from the initial release.                                   |
| 4   | Number taxonomy     | Use `mini_number` only in operator operand positions; represent numeric atoms as `mini_step` initially.                                                                                                                           | Answered 2026-11-30 | Use `mini_number` only for operator operands; numeric atoms are `mini_step` initially.                          |
| 5   | Escape handling     | Preserve raw JS escapes as opaque syntax; do not decode, normalize, or rewrite source content.                                                                                                                                    | Answered 2026-11-30 | Preserve raw JS escapes as opaque pattern syntax.                                                               |
| 6   | Templates           | Fully parse substitution-free templates; treat templates containing `${...}` conservatively and do not invent mini structure across substitution boundaries.                                                                      | Answered 2026-11-30 | Conservative chunks: full parsing without interpolation; separate static chunks and JS substitutions otherwise. |
| 7   | Injection query     | Do not add `injections.scm` initially; direct grammar integration is required.                                                                                                                                                    | Answered 2026-11-30 | No injection query initially; direct grammar integration only.                                                  |
| 8   | Provenance wording  | Document that syntax was derived from upstream sources but no upstream parser code was copied; do not change the local license.                                                                                                   | Answered 2026-11-30 | Cite upstream syntax sources; keep local AGPL-3.0-or-later.                                                     |

## Phase 0 — Upstream research

**Deliverable:** a review-ready syntax inventory and integration proposal.

- [x] Read all of `docs/spec-mini-notation.md`.
- [x] Pin the upstream Strudel commit and version.
- [x] Inspect `krill.pegjs`, `mini.mjs`, upstream mini tests, and official mini-notation documentation.
- [x] Inspect transpiler recognition, tagged-template handling, `mini-off`/`mini-on`, and `miniAllStrings()`.
- [x] Inspect the local grammar, queries, corpus tests, generated artifacts, Makefile, package metadata, CI, and bindings.
- [x] Build a source-traceable syntax inventory with support classifications.
- [x] Identify Tree-sitter-specific limitations, error-recovery risks, and template/escaping edge cases.
- [x] Propose grammar organization, node taxonomy, phases, and a full test strategy.
- [x] Deliver the report for review without implementing or modifying project files.

### Research conclusions carried into implementation

- Upstream recognition is primarily delimiter-based, not function-name-based.
- Single quotes are documented as ordinary strings; the low-level `krill.pegjs` parser accepts both quote types, but the transpiler only rewrites double-quoted literals.
- Untagged templates are recognized upstream, but only the first raw quasi is used; no upstream test proves full mini parsing across `${...}`.
- The core mini grammar includes constructs missing from the main documentation page: `{}` polymeter, `%steps`, `:`, `..`, `.` feet, `^` step markers, patterned operator operands, negative Euclidean parameters, and repeated `!`.
- `(p,s,r?)` is Euclidean syntax, not a separate subdivision operator.
- The experimental Haskellish section of `krill.pegjs` is explicitly labeled experimental upstream.
- Tree-sitter cannot infer aliases such as `const pattern = s; pattern("bd sd")`; that belongs to future semantic analysis.
- Upstream `@strudel/mini` is `AGPL-3.0-or-later`; this repository declares `AGPL-3.0-or-later`, aligned with the official Strudel packages.
- No second generated Tree-sitter parser, Peggy dependency, or external scanner is justified by the research so far.

### Phase 0 acceptance criteria

- [x] The feature inventory is sufficiently complete to guide implementation without assuming behavior.
- [x] Significant new syntax is traceable to official docs, upstream grammar, upstream tests, or clearly marked experimental code.
- [x] Compatibility target and limitations are identified.
- [x] All architectural decisions are reviewed and accepted.

## Phase 1 — Grammar architecture

**Deliverable:** a stable integrated grammar foundation.

- [x] Resolve decision gates 1, 2, and 7.
- [x] Obtain explicit implementation approval.
- [x] Add `grammar/mini_notation.js` for mini pattern rules only.
- [x] Add `grammar/pattern_contexts.js` for centralized recognition rules.
- [x] Keep `grammar.js` as the authoritative aggregator.
- [x] Implement recognized containers, sequence, steps, rests, and subsequences.
- [x] Protect ordinary single-quoted strings, tagged templates, object keys, and module specifiers.
- [x] Run `make generate`, `make test`, and `make check-generated`.
- [x] Review every `node-types.json` change as a public syntax-tree API change.
- [x] Add initial positive, negative, and JavaScript-protection corpus tests.

### Phase 1 acceptance criteria

- [x] Main parser generates successfully.
- [x] Basic mini notation has explicit structural nodes.
- [x] Existing JavaScript parsing remains intact.
- [x] Generated artifacts are synchronized.
- [x] Initial corpus tests pass.

## Phase 2 — Core mini notation

**Deliverable:** documented and tested core syntax.

- [x] Implement sequences, steps, rests, and nested groups.
- [x] Implement `<...>` slow sequences.
- [x] Implement `{}` polymeter with optional `%steps`.
- [x] Implement `,` parallel/stack, `|` choice, and `.` feet.
- [x] Implement `*`, `/`, `@`/`_`, `!`, and `?`.
- [x] Implement `(p,s,r?)` Euclidean syntax.
- [x] Implement `:` tail/list, `..` range, and `^` step markers.
- [x] Add positive, valid-variation, nested, negative, and integrated Strudel cases for each construct.
- [x] Review generated `node-types.json` and document all public nodes and fields.

### Phase 2 acceptance criteria

- [x] Every implemented construct has positive and negative corpus coverage.
- [x] Nested syntax produces explicit, reviewed trees.
- [x] Source ranges are correct.
- [x] No unsupported syntax is silently accepted as valid.

## Phase 3 — Advanced and edge syntax

**Deliverable:** complete coverage of verified non-core behavior.

- [x] Implement patterned operands and negative Euclidean parameters.
- [x] Implement repeated `!`, bare weight operators, and documented numeric operand forms.
- [x] Resolve the `0 .. 4` versus `0..4` tokenization rule with upstream-aligned tests.
- [x] Decide and document the status of every experimental or undocumented row in the research inventory.
- [x] Add the research-inventory traceability table to `docs/mini-notation.md`.
- [x] Add permanent regression tests for every edge case discovered.

### Phase 3 acceptance criteria

- [x] Every inventory row is implemented or explicitly deferred with a reason.
- [x] Compatibility limitations are documented.
- [x] Regression coverage includes discovered edge cases.

## Phase 4 — Embedded-language robustness

**Deliverable:** safe behavior at JavaScript/mini boundaries and under editing.

- [x] Preserve raw escape sequences without decoding or rewriting.
- [x] Fully parse substitution-free templates according to decision 6.
- [x] Handle `${...}` conservatively according to decision 6.
- [x] Localize unmatched delimiters, incomplete operators, and malformed patterns.
- [x] Preserve surrounding JavaScript syntax around malformed patterns.
- [x] Add mixed JavaScript/mini integration corpus cases.
- [x] Add incremental edit sequences for token, delimiter, operator, nested-group, surrounding-JS, and malformed-intermediate edits.
- [x] Verify incremental and fresh parses are equivalent at every edit step.

### Phase 4 acceptance criteria

- [x] No arbitrary JavaScript string is misclassified under the approved recognition policy.
- [x] Invalid mini notation does not unnecessarily corrupt surrounding syntax.
- [x] Incomplete patterns remain parseable where Tree-sitter permits.
- [x] Incremental/fresh equivalence passes for the mini catalog.

## Phase 5 — Queries and tooling

**Deliverable:** stable consumer-facing query and node contract.

- [x] Extend `queries/highlights.scm` with mini captures.
- [x] Add `test/query/mini_notation_*.scm` probe queries.
- [x] Test compilation, captures, determinism, and registration.
- [x] Document mini node names, field names, and capture meanings.
- [x] Validate downstream node access without implementing LSP or semantic behavior.
- [x] Keep `injections.scm` absent unless decision 7 changes.

### Phase 5 acceptance criteria

- [x] Meaningful capturing works against representative patterns.
- [x] Query tests pass.
- [x] The syntax-tree contract is documented.
- [x] Queries remain free of semantic-analysis responsibilities.

## Phase 6 — Performance and reliability

**Deliverable:** measured parser behavior with regression monitoring.

- [x] Add mini fixtures for short, long, operator-dense, deeply nested, malformed, and multi-pattern documents.
- [x] Add dedicated fresh, incremental, and memory benchmarks.
- [x] Record P50, P95, and P99 separately.
- [x] Compare results with committed baselines without treating hardware-dependent deltas as automatic failures.
- [x] Add malformed-input stress cases and permanent regressions.
- [x] Confirm no critical parser crashes in recorded cases.

### Phase 6 acceptance criteria

- [x] Percentile measurements are available for fresh and incremental parsing.
- [x] Incremental correctness passes.
- [x] Performance regressions are investigated and reported.
- [x] No known correctness regression remains untracked.

## Phase 7 — Mini-notation release readiness

**Deliverable:** complete, documented, distributable integration.

- [x] Regenerate parser artifacts after all grammar changes.
- [x] Complete `docs/mini-notation.md` with syntax, recognition, escaping, templates, nodes, fields, and limitations.
- [x] Complete the inventory-to-tests-to-docs traceability table.
- [x] Run the full verification and CI workflow.
- [x] Verify package contents and installed-package parsing.
- [x] Review licensing and provenance.
- [x] Prepare release notes and changelog entries.
- [x] Obtain explicit release authorization before publishing.

### Phase 7 acceptance criteria

- [x] Generated artifacts are synchronized.
- [x] Documentation matches implemented and verified behavior.
- [x] All acceptance criteria above pass.
- [x] Release is versioned and explicitly authorized.

## Active work (opened 2026-12-28)

Proposed from a cross-project status review. Phases 0–7 remain complete. The
`v2.2.1` publication is confirmed for crates.io, npm and PyPI (T-1). The
2.2.0 publish run had failed jobs, recorded above.

- [x] **T-1 (P0): record v2.2.1 publication evidence (verified 2026-12-28).**
      The local `v2.2.1` tag is present. The crates.io versions API lists `2.2.1`
      published 2026-12-22T09:11:40Z; npm lists `2.2.1`; PyPI lists `2.2.1`. The
      GitHub release state was not checked.
- [x] **T-2 (P1): close the `%` and `??` expression gaps (verified 2026-12-28).**
      Grammar support was explicitly authorized. Added `%`, `&&`, `||`, `??`,
      compound assignments (`+=`, `-=`, `*=`, `/=`, `%=`, `&&=`, `||=`, `??=`),
      optional calls (`fn?.(...)`), and Unicode identifiers in host JavaScript
      expressions. Added `test/corpus/host_expression_operators.txt` (14 cases),
      regenerated artifacts with pinned CLI `0.27.3`, reviewed `src/node-types.json`
      (no new named nodes; `assignment_expression.operator` field added and
      `binary_expression.operator` token union widened), updated queries and
      documentation, and recorded the syntax-tree change in `CHANGELOG.md`.
      Unparenthesized `??`/`||` and `??`/`&&` mixtures remain permissively
      accepted; this limitation is documented.
- [x] **T-3 (P1): upstream drift check (verified 2026-12-28).** Read-only
      comparison of `packages/mini/krill.pegjs` and
      `packages/mini/test/mini.test.mjs` between pinned commit `5ae98ffd`
      (2026-12-21) and current `uzu/strudel` `main` (`b65e4024`, 2026-12-26)
      found both files byte-identical. Latest upstream commit touching
      `packages/mini` is `94f94615` (2026-12-15), already an ancestor of the pin.
      No mini-notation alignment needed.
- [x] **T-4 (P2): consumer version check (verified 2026-12-28).**
      `strudel-lsp-server@1.8.0`, `strudel-formatter@0.2.0` and `strudel-mcp`
      each resolve a single `tree-sitter-strudel@2.2.1` in their lockfiles with
      identical integrity hash (`sha512-t1GhgoyQ...`), matching the published
      syntax-tree contract documented here. Recheck after the next server
      release and after a new grammar release are separate future triggers.

## Deferred work

Use this section for worthwhile improvements that are intentionally postponed.

### Active inherited deferrals

- **Swift binding behavioral coverage**
  - Opportunity: parse representative compositions, execute official queries, cover recovery, and compare incremental and fresh parses through the Swift binding.
  - Reason: current gates validate the package surface and XCTest load path; no Swift consumer bug requires deeper coverage.
  - Trigger: Swift is promoted to a first-class distributed binding or a Swift-specific behavior defect is reported.
  - Historical evidence: [archived roadmap](roadmap-archive-2026-11-30.md).

- **Remaining `locals.scm` semantic follow-ups**
  - Opportunity: capture import aliases, nested array-pattern bindings, catch/function scopes correctly, and narrow the blanket reference rule.
  - Reason: current query behavior is audited and intentional; these are semantic refinements.
  - Trigger: a concrete downstream locals defect or a dedicated semantic-query phase.
  - Historical evidence: [locals audit](locals-audit.md).

### Approved mini-notation deferrals

- Experimental Haskellish parser section in `krill.pegjs`.
- `cat[...]`, `setcps`, `setbpm`, and `hush` commands from that section.
- Tagged `tidal` templates.
- Mondo notation.
- Alias and user-defined pattern-function recognition.

### Resolved inherited deferral

- Automated query capture and incremental parsing tests were completed in the archived Phase 5 and Phase 6 work. Historical evidence remains in [roadmap-archive-2026-11-30.md](roadmap-archive-2026-11-30.md).

## Versioning and phase tags

- Release and phase-complete tags use annotated `vMAJOR.MINOR.PATCH` tags, for example `v1.2.0`.
- Create a phase tag only after the phase acceptance criteria pass and tracked version metadata matches the tag.
- Work for the following phase uses a `phase/<number>-<slug>` branch created from the phase tag.
- Legacy tags `1.1.5` and `v1.1.x` are historical exceptions; do not create new non-`vX.Y.Z` tags.
- Do not push tags from ordinary commits. The publish workflow triggers on tag push, so tag pushes require explicit release authorization.

## Verification log

- 2026-11-30 — Phase 0 — upstream research: read `docs/spec-mini-notation.md` in full; pinned `uzu/strudel` `main` to commit `98b71bcb4d55fce58e562a4940494c23678cfa7a`; inspected authoritative mini grammar, evaluator, tests, official docs, transpiler recognition, and core string-parser hook; delivered the review report without implementation.
- 2026-11-30 — Roadmap — archived prior completed work: copied the previous roadmap to [roadmap-archive-2026-11-30.md](roadmap-archive-2026-11-30.md) with a historical notice and replaced the active roadmap with the mini-notation plan. No tests, benchmarks, generation, builds, dependency installs, or Git-mutating commands were run for this documentation update.
- 2026-11-30 — Phase 0 — decision gates: all eight decisions were answered in review: upstream-faithful recognition; separate `mini_slow_sequence` and `mini_choice` nodes; defer all experimental/separate embedded syntax; `mini_number` only for operator operands; raw escapes preserved; conservative template chunks; no initial injection query; cite upstream syntax sources and keep local `AGPL-3.0-or-later`. Implementation remains unapproved and unchanged.
- 2026-11-30 — Phase 1 — grammar architecture: added `grammar/mini_notation.js` and `grammar/pattern_contexts.js`; integrated both into `grammar.js`; implemented recognized mini steps, rests, sequences, subsequences, and empty recognized containers; protected single-quoted strings, tagged templates, object keys, and module specifiers. `make generate` succeeded; `make test` passed with 171/171 corpus cases; `make check-generated` was run and reports only uncommitted generated-artifact differences. `src/node-types.json` now exposes `mini_pattern`, `mini_sequence`, `mini_subsequence`, `mini_step`, `mini_rest`, and `pattern`/`body`/`element`/`substitution` fields on `string` and `template_string`. Added initial positive, negative, and protection corpus files `mini_notation_recognition.txt` and `mini_notation_protection.txt`.
- 2026-11-30 — Phase 2 — core mini notation: implemented `<...>` as `mini_slow_sequence`, excluding angle brackets from opaque step characters; updated pattern templates and regenerated artifacts. `make generate` succeeded; `make test` passed with 172/172 corpus cases. Added slow-sequence recognition corpus case.
- 2026-11-30 — Phase 2 — core mini notation: implemented `{...}` as `mini_polymeter` with comma-separated pattern bodies and optional `%steps`; excluded comma, percent, and braces from opaque step characters. `make generate` succeeded; `make test` passed with 173/173 corpus cases. Added polymeter recognition corpus case.
- 2026-11-30 — Phase 2 — core mini notation: added `mini_stack` for `,`, `mini_choice` for `|`, and `mini_feet` for `.`, each with repeated `element` fields containing `mini_sequence` nodes. Refactored `mini_slow_sequence` and `mini_polymeter` bodies to repeated `mini_sequence` fields so commas inside `<...>` and `{...}` remain outer body separators. Added group nodes to the flat template element list, resolved the shared `mini_sequence` prefix with a documented GLR conflict, and kept periods valid inside steps while excluding period-only tokens from `mini_step`. Added positive, nested, template, integrated, protection, and invalid corpus cases. Accept/reject behavior for the new positive and negative cases was cross-checked against the pinned upstream `krill-parser.js`. `make generate` succeeded; `make test` passed with 190/190 corpus cases; incremental equivalence, query, regression, formatting, and static checks passed. Template chunking remains the flat transitional shape; separators that cross `${...}` substitution boundaries are deferred to Phase 4.
- 2026-12-01 — Phase 2 — core mini notation: implemented `*`, `/`, `@`/`_`, `!`, and `?` as `mini_fast`, `mini_slow`, `mini_weight`, `mini_replicate`, and `mini_degrade`, each with `operand` and `amount` fields; `amount` is optional only on `mini_degrade`. Operators nest left-to-right, apply to steps and nested containers, and work in recognized templates. Numeric operands use `mini_number`; bare weight operators, repeated `!`, patterned operands, and negative operands remain Phase 3. Added positive, valid-variation, nested, negative, and integrated corpus files `mini_notation_operators.txt` and `mini_notation_operators_invalid.txt`. Accept/reject behavior was cross-checked against the pinned upstream `krill-parser.js`, including the `_2` step versus spaced `bd _2` weight distinction. `src/node-types.json` was reviewed for the six new public node types and updated field unions. `make generate` succeeded; regenerating again produced byte-identical `parser.c`, `grammar.json`, and `node-types.json`; `make test` passed with 203/203 corpus cases; formatting, static, incremental equivalence, query, regression, and benchmark-validation checks passed.
- 2026-12-01 — Phase 2 — core mini notation: implemented `(p,s,r?)` as `mini_euclidean` with `operand`, `pulse`, `step`, and optional `rotation` fields; simple numeric parameters use `mini_number`, while negative and patterned parameters remain Phase 3. Euclidean rhythms work with operators, groups, stacks, and recognized templates, including trailing commas in parameter lists. Added positive and negative corpus files `mini_notation_euclidean.txt` and `mini_notation_euclidean_invalid.txt`. Accept/reject behavior was cross-checked against the pinned upstream `krill-parser.js`; `make generate` succeeded; `make test` passed with 215/215 corpus cases.
- 2026-12-01 — Phase 2 — core mini notation: implemented `:` as `mini_tail`, `..` as `mini_range`, and `^` as an optional `step_marker` field on `mini_sequence`. Tail and range operands are operated slices and work in recognized templates; `^` is exposed as a field and remains compatible with steps containing `^` after their first character. Added positive and negative corpus files `mini_notation_tail_range_markers.txt` and `mini_notation_tail_range_markers_invalid.txt`. Accept/reject behavior was cross-checked against the pinned upstream `krill-parser.js`; `make generate` succeeded; `make test` passed with 222/222 corpus cases.
- 2026-12-01 — Phase 2 — core mini notation: reviewed corpus coverage for sequences, steps, rests, nested groups, slow sequences, polymeters, stacks, choices, feet, operators, Euclidean rhythms, tail, range, and step markers. Existing recognition, invalid, operator, Euclidean, tail/range, protection, and integrated Strudel corpus files provide positive, valid-variation, nested, negative, and integrated cases; `make test` passed with 222/222 corpus cases.
- 2026-12-01 — Phase 2 — core mini notation: reviewed generated `src/node-types.json` and documented the public mini-notation nodes and fields in `docs/mini-notation.md`, including optional fields, operator nesting, numeric operands, tail/range operands, and current limitations.
- 2026-12-01 — Phase 2 — core mini notation: verified source ranges on representative operator, Euclidean, tail, range, and step-marker patterns; node spans matched their source text, and incremental/fresh equivalence passed for 21/21 sequences.
- 2026-12-01 — Phase 2 — core mini notation: compared accept/reject behavior against the pinned upstream `krill-parser.js` for representative supported, deferred, and invalid mini patterns. Mismatches were limited to constructs explicitly deferred to Phase 3 (bare weight operators, repeated `!`, negative and patterned Euclidean parameters, and range tokenization edge cases); no deferred or invalid construct was silently accepted.
- 2026-12-01 — Phase 3 — advanced and edge syntax: implemented patterned operands and negative Euclidean parameters by allowing operated slices and negative `mini_number` values in operator and Euclidean parameter positions. Updated operator corpus expectations and `docs/mini-notation.md`. `make generate` succeeded; `make test` passed with 230/230 corpus cases; incremental equivalence, query, formatting, and static checks passed.
- 2026-12-01 — Phase 3 — advanced and edge syntax: implemented repeated `!`, bare `@`/`_` weight operators, and exponent-capable numeric operands. Weight and replicate amounts are now optional, repeated replication nests as successive operators, and `mini_number` accepts exponential notation. Updated operator corpus expectations. `make generate` succeeded; `make test` passed with 230/230 corpus cases.
- 2026-12-01 — Phase 3 — advanced and edge syntax: resolved `0 .. 4` versus `0..4` tokenization by representing range as two feet separators, allowing dotted steps such as `..b` and `a..` while preserving upstream acceptance. Updated corpus expectations. `make generate` succeeded; `make test` passed with 222/222 corpus cases.
- 2026-12-01 — Phase 3 — advanced and edge syntax: added the research-inventory traceability table to `docs/mini-notation.md`, documenting implemented and deferred mini-notation constructs.
- 2026-12-01 — Phase 3 — advanced and edge syntax: documented experimental and undocumented mini-notation rows as deferred, including the Haskellish parser, `cat[...]`, `setcps`, `setbpm`, `hush`, tagged `tidal` templates, mondo notation, and alias recognition. Statuses are recorded in the roadmap and `docs/mini-notation.md`.
- 2026-12-01 — Phase 3 — advanced and edge syntax: added permanent regression coverage for discovered edge cases, including operator, Euclidean, tail, range, step-marker, and tokenization cases. `make test` passed with 222/222 corpus cases.
- 2026-12-01 — Phase 4 — embedded-language robustness: verified raw escape sequences are preserved without decoding or rewriting in recognized strings and templates. Added `test/corpus/mini_notation_escapes.txt` covering tab, newline, backslash, quote, backtick, escaped-substitution, and unicode escapes. Confirmed node text retains literal backslash sequences (e.g. `bd\tsd`). `make test` passed with 226/226 corpus cases.
- 2026-12-01 — Phase 4 — embedded-language robustness: implemented Decision 6 template handling. Substitution-free untagged templates are fully parsed as mini-notation; untagged templates containing `${...}` are parsed conservatively as opaque `template_chars` separated by `template_substitution`, with no mini structure invented across substitution boundaries. Added `src/scanner.c` external scanner token to disambiguate interpolated templates, updated template corpus expectations, and added conservative interpolation coverage. `make generate`, `make test` (227/227), `make test-incremental`, `make test-query`, `make check-format`, and `make check-static` passed.
- 2026-12-02 — CI and benchmark alignment: rebuilt the local Node addon, refreshed `benchmarks/results/baseline.json`, `benchmarks/results/baseline-sources/`, and `benchmarks/results/budgets.json` against the updated 2,838-byte `test/fixtures/test.strdl` and current parser (`4af1f5e`), updated `scripts/check_c_binding.py`, `scripts/check_generated_runtime.py`, `scripts/check_package_integrity.py`, and `scripts/check_tarball_install.py` for `src/scanner.c` and npm 12 `npm pack --json` output, and cleared conflicting ambient `clang` env vars when Node's `common.gypi` targets GCC in Node clean-build/runtime/tarball checks. `make verify`, `make test-node`, `make test-node-clean-build`, `make test-generated-runtime`, `make test-c`, `make test-rust`, `make check-version`, `make test-package`, `make test-tarball-install`, `make build`, `make performance-report`, and `make test-python PYTHON=python3` passed; `make test-python` with `.venv` needs `setuptools`/`wheel` installed from `requirements-dev.txt`, and `make test-swift` requires a local Swift toolchain on `PATH`.
- 2026-12-02 — Phase 4 — Decision 6 templates: finalized substitution-free untagged templates as a single `pattern: (mini_pattern)` tree and interpolated untagged templates as `template_chars` chunks plus `template_substitution` fields, with no mini structure invented across substitution boundaries. Corrected four stale corpus expectations (escaped `\${...}` in `mini_notation_escapes.txt` and `mini_notation_recognition.txt`, the `separators in templates` tree, and the interpolated chunk counts in `templates.txt`) and updated `docs/mini-notation.md` to document the new tree, the two template node types, and the two new inventory rows. `make test` passed 229/229 corpus cases; regeneration was byte-identical; `make check-format`, `make check-static`, `make test-incremental`, `make test-query`, `make test-regressions`, and `make test-recovery` passed.
- 2026-12-02 — Phase 4 — error localization: under the approved decision to keep Tree-sitter's generic error recovery (no new node types), added `test/corpus/recovery_mini_notation.txt` with 10 permanent cases covering trailing `*`, `/`, and `!` operators, unmatched `[`, `<`, `{`, and nested `[` delimiters, a dangling separator after a choice, malformed patterns between surrounding declarations, and a valid call after a malformed pattern. Expected trees were generated from the Node binding so zero-width `MISSING` delimiters are recorded explicitly. No grammar change was needed; errors stay inside the recognized literal and surrounding JavaScript parses normally. `make test` passed 239/239 corpus cases and `make test-recovery` passed.
- 2026-12-02 — Phase 4 — integration coverage: added `test/corpus/mini_notation_integration.txt` with 9 mixed JavaScript/mini cases covering chained calls in declarations, labeled statements with nested mini calls, arrays of patterns with arrow callbacks, object values with mini patterns, destructuring with conservative interpolation, protected module specifiers beside mini arguments, conditional pattern choice, template patterns with arrow layers and object arguments, and a multi-statement arrangement with `export default`. Expectations were generated from the current CLI parser because the locally built Node addon is stale relative to `src/parser.c`. The module specifier remains an ordinary string while mini arguments expose `pattern` nodes. No grammar change was needed. `make test` passed 248/248 corpus cases.
- 2026-12-02 — Phase 4 — incremental catalog: added `test/fixtures/mini-notation.strdl` and eight sequences to `test/fixtures/incremental_sequences.json` covering mini step-token replacement, unmatched and restored nested delimiters, operator amount edits, nested-group edits, surrounding JavaScript edits, malformed intermediate operator states, substitution-free template edits, and substitution renames inside interpolated templates. `make test-incremental` compared incremental and fresh trees at every step: 29/29 sequences, 39 steps, 7 malformed intermediate steps, 29/29 final sources clean and equivalent. Phase 4 items 163 and 164 and all four Phase 4 acceptance criteria are now satisfied. No grammar change was needed.
- 2026-12-02 — Phase 2/3 correction — restore reachable syntax nodes: discovered that `mini_euclidean`, `mini_tail`, and `mini_range` were defined in `grammar/mini_notation.js` but unreachable from `_mini_slice` after commit `e996b52`, so no parse tree contained them and `src/node-types.json` omitted them. Restored them to `_mini_slice`, restored `(`/`)`/`:` exclusions in `STEP_CHARACTER` and `NON_DOT_STEP_CHARACTER`, and replaced the two-feet range representation with a dedicated `RANGE_OPERATOR` (`..`) token. `make generate` succeeded; 20 corpus cases across 8 files were regenerated from the current parser (including `MISSING` and `ERROR` nodes via a rebuilt Node addon). `make test` passed 248/248; `make test-incremental` 29/29; `make test-recovery`, `make test-query`, `make check-format`, and `make check-static` passed. The restored trees match the pre-regression corpus shapes.
- 2026-12-02 — Phase 5 — queries and tooling: under the approved hybrid capture policy, added seven dedicated captures to `queries/highlights.scm` (`@mini.slow_sequence`, `@mini.polymeter`, `@mini.euclidean`, `@mini.choice`, `@mini.stack`, `@mini.tail`, `@mini.range`) and extended `@number` to `mini_number`; generic token captures continue to cover mini operators and delimiters. Added eight `test/query/mini_notation_*.scm` probes using the public `body`, `element`, `operand`, `pulse`, `step`, and `amount` fields, registered them in `Makefile`, and added the mini fixture to `FIXTURES`. Updated `docs/highlight-captures.md` (23 named captures), `docs/queries.md`, and the roadmap. `make test-query` verified 13 slow sequences, 1 polymeter, 3 Euclidean rhythms, 36 tails, 1 range, 1 choice, 13 stacks, and 8 mini numbers; compilation, determinism (1499 captures across 1499 ranges), registration, and negative controls passed. `queries/injections.scm` remains absent under decision 7. All Phase 5 items and acceptance criteria are satisfied.
- 2026-12-02 — Phase 6 — mini benchmark fixtures: extended `scripts/generate_benchmark_fixtures.py` with a deterministic `mini` kind and added six fixture variants (short, long, operator-dense, deeply nested, malformed, multi-pattern) plus the committed mini composition as `representative-mini`. `python3 scripts/generate_benchmark_fixtures.py --update-manifest` regenerated 12 fixtures; `make check-benchmark-fixtures` passed with all hashes and regeneration checks. Clean variants parsed without `ERROR`/`MISSING` nodes and `mini-malformed` parsed with `ERROR` nodes, matching manifest `expected_clean` values. All 12 fixtures parsed without crashes (nonzero exits occur only for the two intentionally malformed stress fixtures).
- 2026-12-02 — Phase 6 — baseline and budget refresh: the previous baseline was structurally invalid because the incremental catalog had grown to 29 sequences and referenced `representative-mini`. Under the approved full-refresh decision, ran three complete default-configuration sessions (15 iterations, 2 warmups) and rebuilt `benchmarks/results/baseline.json`, `benchmarks/results/baseline-sources/`, and `benchmarks/results/budgets.json`. New baseline covers 12 fixtures, 29 sequences, and 39 edit steps at commit `4d3a3af` on Node `v26.14.0`; budgets cover 3 sessions and 82 cases. `make check-benchmark-baseline`, `make reproduce-benchmark-baseline`, and `make check-benchmark-budgets` passed. `make performance-report` compared a further session: 287 metrics, 31 above-envelope warnings, 0 non-comparable sessions. Since baseline and current tree are the same commit, the deltas are run-to-run variance under normal desktop load rather than code regressions; all warnings are informational and non-gating. Updated `docs/benchmarking.md` fixture inventory, stream counts, baseline provenance, and verification bullets. All Phase 6 items and acceptance criteria are satisfied.
- 2026-12-02 — Phase 7 — artifacts, documentation, and CI: `make generate` left `parser.c`, `grammar.json`, and `node-types.json` byte-identical and `make check-generated` passed. Expanded `docs/mini-notation.md` with syntax examples, recognition, escaping, templates, the query-capture column, a provenance section, and an inventory-to-tests-to-docs traceability table; corrected stale "mini is opaque" claims in `docs/grammar-architecture.md`. Removed the legacy `"*.wasm"` entry from `package.json` `files`: `docs/compatibility.md` states no WASM artifact is shipped and the tarball checker forbids `.wasm`, so a locally built WASM file had made `make ci` fail. `make ci` then passed end to end: generated artifacts, formatting, static checks, corpus (248/248), incremental equivalence, queries, regressions, all benchmark structural checks, Node binding and clean build, generated runtime, C/Python/Rust/Swift bindings, version alignment, package integrity, tarball install and parse, and build. Licensing reviewed: `AGPL-3.0-or-later` is consistent across `LICENSE`, `package.json`, `tree-sitter.json`, `pyproject.toml`, and `Cargo.toml`; upstream provenance is documented without copying upstream parser code and without changing the local license (decision 8). Phase 7 items for artifacts, documentation, traceability, CI, packaging, and licensing are satisfied.
- 2026-12-02 — Phase 7 — release notes: under the approved decision to prepare 2.1.0 notes without publishing, added a `2.1.0` CHANGELOG section summarizing the mini-notation feature, public syntax-tree changes, query captures, recovery/incremental/benchmark coverage, and the restored Euclidean/tail/range nodes. Bumped the version to `2.1.0` across `Makefile`, `package.json`, `package-lock.json`, `tree-sitter.json`, `pyproject.toml`, `Cargo.toml`, `Cargo.lock`, `CMakeLists.txt`, `tree-sitter-strudel.pc`, and `CHANGELOG.md`; `make check-version` reported 2.1.0 aligned across 10 sources. No tag was created and nothing was pushed or published; explicit release authorization remains outstanding.
- 2026-12-04 — release preparation — method highlighting and documentation audit: verified the published behavior of `@function.method` on property identifiers with priority 110 and the priority-aware determinism rule. Updated `CHANGELOG.md` with an Unreleased entry, aligned `docs/queries.md`, `docs/ci.md`, `docs/test-strategy.md`, `docs/testing-procedures.md`, `docs/highlight-captures.md`, `docs/query-audit.md`, and `docs/regression-coverage.md`, refreshed stale mini-notation and version claims in `README.md`, `docs/compatibility.md`, `docs/syntax-coverage-matrix.md`, `docs/syntax-evidence.md`, `docs/grammar-architecture.md`, and `docs/spec-mini-notation.md`, and completed the incremental catalog and node/field inventories. `make verify-all` passed end to end: generated artifacts, formatting, static checks, 248/248 corpus cases, 29/29 incremental sequences, 33 query capture assertions with 1,581 deterministic captures and 112 priority-resolved overlaps, 17-bug/76-assertion regression inventory, all benchmark structural checks, Node/clean-build/generated-runtime/C/Python/Rust/Swift bindings, version alignment, 19-file package integrity, and tarball install and parse. `make test-recovery` separately passed 95 cases.
- 2026-12-04 — release 2.1.1 — explicit release authorization received for the method-highlighting fix. Bumped tracked version metadata from 2.1.0 to 2.1.1, regenerated parser artifacts, and moved the `@function.method` specificity and priority-aware determinism fixes from `Unreleased` into a dated 2.1.1 changelog section.
- 2026-12-22 — upstream alignment — refreshed the pinned upstream `uzu/strudel` reference from `98b71bcb` to `5ae98ffd` (2026-12-21) after auditing upstream mini-notation changes (`b270992b04`, `94f94615f7`). Extended `mini_euclidean` so `step` and `rotation` are optional and parameters accept `mini_sequence` values, covering upstream `(p)` seg syntax and sequenced parameters such as `bd(3 5,8 16)` without adding a semantic `mini_seg` node. Removed the six now-unnecessary mini GLR conflicts from `grammar.js`. Updated corpus cases and recovery expectations, regenerated artifacts (`src/node-types.json`: `mini_euclidean.step` optional, `mini_sequence` added to parameter field unions), and refreshed `docs/mini-notation.md`, `docs/roadmap.md`, `grammar/mini_notation.js`, and `CHANGELOG.md`.
- 2026-12-22 — release 2.2.0 preparation — bumped version metadata from 2.1.1 to 2.2.0 across all aligned sources, moved the upstream mini-notation changes and license-alignment declaration update into a dated `2.2.0` changelog section, and refreshed current-version statements in `docs/compatibility.md`. No tag was created and nothing was published; explicit release authorization remains outstanding.
- 2026-12-22 — release 2.2.0 — explicit release authorization received. Marked the Phase 7 authorization gate complete and prepared annotated tag `v2.2.0` to trigger `.github/workflows/publish.yml`.
- 2026-12-22 — release 2.2.1 — `v2.2.0` created the GitHub release, but the crates publish job failed because `tree-sitter/workflows@main` regenerates parser headers with CLI 0.27.3 while `src/tree_sitter/array.h` was generated with 0.27.2; two macos-15 matrix jobs also failed before npm/PyPI publishes ran. Regenerated with CLI 0.27.3, pinned `tree-sitter-cli` to 0.27.3, bumped version metadata to 2.2.1, and prepared annotated tag `v2.2.1` under the existing release authorization.
- 2026-12-28 — publication evidence — read-only registry checks confirmed `2.2.1` on crates.io (2026-12-22T09:11:40Z), npm and PyPI; local tag `v2.2.1` is present.
- 2026-12-28 — T-2 — host-expression operator and identifier gaps: under explicit authorization, added `%`, `&&`, `||`, `??`, compound assignments (`=`, `+=`, `-=`, `*=`, `/=`, `%=`, `&&=`, `||=`, `??=`), optional calls (`arguments` accepts `?.(`), and Unicode `identifier` regex (`\p{ID_Start}`/`\p{ID_Continue}` with `$`, `_`, ZWNJ, ZWJ) to `grammar.js`; added `logical_and` and `logical_or` precedence levels. Regenerated `src/parser.c`, `src/grammar.json`, and `src/node-types.json` with Tree-sitter CLI `0.27.3` and reviewed the public syntax-tree delta (60 named node types and 40 fields unchanged; `assignment_expression.operator` added; `binary_expression.operator` gains `%`, `&&`, `??`, `||`; anonymous token list extended). Added 14 corpus cases in `test/corpus/host_expression_operators.txt`, extended `queries/highlights.scm` and `test/query/operators.scm` `@operator` captures, and updated `CHANGELOG.md`, `README.md`, `docs/grammar-architecture.md`, `docs/highlight-captures.md`, `docs/mini-notation.md`, and `docs/syntax-coverage-matrix.md`. Core verification gate passed with pinned CLI `0.27.3`: formatting, static checks, 263/263 corpus cases, incremental equivalence (29/29), query compilation/execution/determinism, regression coverage (17 bugs, 76 assertions), benchmark fixtures, baseline reproduction (82 cases), and budgets. Note: local `node_modules/.bin/tree-sitter` was 0.27.2 while `array.h` and committed parser were generated with 0.27.3; a pinned 0.27.3 binary was used in `/tmp/opencode` without changing project dependencies.
- 2026-12-28 — T-3 — upstream drift check: read-only network comparison of `uzu/strudel` `packages/mini/krill.pegjs` and `packages/mini/test/mini.test.mjs` at pinned commit `5ae98ffd7643cfd28148e4712f7147e044999daa` against current `main` (`b65e402426a1`, 2026-12-26) found both files byte-identical (21,314 and 14,097 bytes). The latest upstream commit touching `packages/mini` is `94f94615f77c` (2026-12-15), already included in the pin. No alignment needed; any future grammar change remains a separate decision.
- 2026-12-28 — T-4 — consumer version check: read-only inspection of local consumer lockfiles confirmed a single `tree-sitter-strudel@2.2.1` resolution with identical npm integrity (`sha512-t1GhgoyQPShLK0emqig5SdhCXmnWBccZ1Zwuhh5Ol8k+B2i80oBmlzwcSfLVVEQAAf+uss2soo6y+0qbCvwTWA==`) in `strudel-lsp-server@1.8.0` (direct), `strudel-formatter@0.2.0` (direct), and `strudel-mcp` (transitive via both). All match the published 2.2.1 syntax-tree contract; recheck after the next server release.
- 2026-12-28 — pre-release audit remediation — P1 and P2 items: fixed the dead 15th `BUG-010` case in `test/corpus/recovery_limitations.txt` (now executes 15/15 cases with an explicit `MISSING` delimiter and no ANSI artifacts) and strengthened `scripts/check_regression_coverage.py` to require a `---` separator, expected tree, and absence of ANSI escapes; verified with a dead-case negative control. Added `test/fixtures/host_expression_operators.strdl` (all 12 new `@operator` tokens), `test/query/operator_fields.scm`, a binding operator-token identity test, 11 valid/boundary/Unicode corpus cases in `test/corpus/host_expression_operators.txt` (26 cases), and 7 invalid/recovery cases in `test/corpus/recovery_host_expression_operators.txt`. Added 5 incremental sequences (34/34 sequences, 52 steps, 8 malformed) and added the host-operator fixture to the benchmark manifest (13 fixtures). Fixed UTF-16 offset handling in `scripts/bench_common.js` and `bindings/node/binding_test.js` (the tree-sitter Node 0.25.x binding uses UTF-16 code units), plus a Unicode incremental binding test. Added `THIRD-PARTY-NOTICES` preserving Tree-sitter MIT notices and shipped it in npm (`package.json`), crates.io (`Cargo.toml`), CMake install, and `scripts/check_package_integrity.py` (20 packed files; added `*.wasm` forbidden pattern). Refreshed benchmark baseline and budgets over three complete default sessions at commit `e335d03` (13 fixtures, 34 sequences, 329 comparable metrics, 37 non-gating above-envelope warnings, 0 non-comparable). P2 hygiene: quoted `scripts/local_install.sh` paths, pinned Swift `SwiftTreeSitter` to `exact: "0.10.0"` (tools version 5.9, verified `make test-swift`), added path-safety checks to `scripts/check_rust_binding.py`, made CMake regeneration opt-in and installed `LICENSE`/`THIRD-PARTY-NOTICES`, ignored `.build/` in `.gitignore`/`.prettierignore`, and refreshed `docs/testing-procedures.md` and `docs/benchmarking.md`. `make ci` exited 0 with local CLI `0.27.3`: 283/283 corpus, 103 recovery cases, 34/34 incremental, 34 query capture assertions, 1713 deterministic captures, 9 Node binding tests, all bindings, package integrity, and tarball install/parse. Downstream consumer upgrades remain separate explicitly authorized changes in their own repositories.
- 2026-12-28 — pre-release audit remediation — P0 blockers: (1) decided **3.0.0 (Major)** for the `assignment_expression.operator` CST field addition per `docs/compatibility.md#breaking-change-policy-for-cst-and-queries`; bumped all 10 version sources, moved `CHANGELOG.md` `[Unreleased]` into a dated `3.0.0` section with breaking-change and migration notes, and updated current-version statements in `docs/compatibility.md`. (2) scoped optional `?.` to `call_expression` instead of shared `arguments`, so `new_expression.arguments` cannot contain `?.`; documented the remaining permissive acceptance of `new Foo?.(1)` and `??`/`&&`/`||` mixtures as editor-recovery limitations and added corpus case `permissive optional call after new expression` (264/264 cases). No `src/node-types.json` change resulted. (3) ran `npm ci` to synchronize local CLI to locked `0.27.3`, added a CLI-version guard to `make check-generated`, refreshed stale `0.27.2` statements in normative docs, and corrected `docs/grammar-architecture.md` verification date and external-scanner statement. (4) hardened `.github/workflows/publish.yml`: tag trigger `v*`, `verify-tag` job asserting `vMAJOR.MINOR.PATCH` equals `package.json` plus `make check-version`/`check-generated`, `verify-release` job calling a new `workflow_call` trigger in `ci.yml` for the full gate, least-privilege job permissions, and all four `tree-sitter/workflows` reusable workflows pinned to commit `ae8b0ffd` with `generate: false`; updated `scripts/check_rust_binding.py` and release docs accordingly. (5) fixed broken operator Markdown tables in `docs/grammar-architecture.md` and `docs/highlight-captures.md` and added `operator` to the public field inventories in `docs/grammar-architecture.md` and `docs/syntax-coverage-matrix.md`. Verified with CLI `0.27.3`: formatting, static checks, 264/264 corpus, 29/29 incremental, query compilation/execution/determinism, regression coverage, benchmark structural checks, version alignment at `3.0.0`, all bindings, package integrity, and tarball install/parse.

## Historical anchor compatibility

### Phase 7 — Packaging and compatibility

The original Phase 7 is complete and archived in [roadmap-archive-2026-11-30.md](roadmap-archive-2026-11-30.md). This heading is retained so existing links to `#phase-7--packaging-and-compatibility` continue to resolve.

### Verification log

Historical verification entries are in [roadmap-archive-2026-11-30.md#verification-log](roadmap-archive-2026-11-30.md#verification-log). The active log is above.

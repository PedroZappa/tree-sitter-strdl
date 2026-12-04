# Incremental editing sequences

This document defines the editing sequences used for incremental-parsing equivalence tests. The authoritative data is [test/fixtures/incremental_sequences.json](../test/fixtures/incremental_sequences.json).

## Fixtures

| Key              | File                                                                        | Role                                                                                                                                               |
| ---------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `representative` | [`test/fixtures/test.strdl`](../test/fixtures/test.strdl)                   | Full documented Strudel arrangement with declarations, method chains, arrows, objects, template literals, mini-notation strings, and nested calls. |
| `compact`        | [`test/fixtures/test-local.strdl`](../test/fixtures/test-local.strdl)       | Small composition probe used for short edit sequences.                                                                                             |
| `mini`           | [`test/fixtures/mini-notation.strdl`](../test/fixtures/mini-notation.strdl) | Representative mini-notation composition used for token, delimiter, operator, template, and substitution edits.                                    |

## Edit format

Each sequence starts from its fixture and applies edits in order. Every edit is a `replace` operation:

- `old`: exact text to find in the current source.
- `new`: replacement text; an empty string deletes the match.
- `occurrence`: zero-based match index among matches in the current source; defaults to `0`.

Using current-source matches rather than precomputed byte offsets keeps the sequences readable and lets a harness compute the byte range immediately before each edit.

## Sequences

| ID                             | Fixture        | Categories                                       | Description                                                           |
| ------------------------------ | -------------- | ------------------------------------------------ | --------------------------------------------------------------------- |
| `method-chain-insertion`       | representative | insertion, method-chain                          | Insert `.gain(0.9)` into the first melody chain.                      |
| `pattern-string-replacement`   | representative | replacement, pattern-string                      | Replace both copies of a mini-notation pattern string with a variant. |
| `declaration-deletion`         | representative | deletion, declaration                            | Remove the unused `vox` declaration.                                  |
| `nested-object-edits`          | representative | nested-edit, object-literal                      | Change two properties inside the same `_pitchwheel` object.           |
| `malformed-call-repair`        | representative | malformed-state, repair, call                    | Delete and restore the closing `)` of `setCps`.                       |
| `declaration-insertion`        | representative | insertion, declaration                           | Insert a new `m3` declaration before `dr`.                            |
| `arrow-parameter-rename`       | representative | replacement, arrow-parameter                     | Rename both `layer` callback parameters.                              |
| `method-deletion`              | representative | deletion, method-chain                           | Remove a `postgain` method from the first melody chain.               |
| `call-statement-insertion`     | representative | insertion, call-statement                        | Insert a top-level `s("bd sd hh sd")` call.                           |
| `template-content-edit`        | representative | replacement, template-content                    | Edit mini-notation content inside an opaque template literal.         |
| `compact-set-cps`              | compact        | replacement, compact-fixture                     | Change the tempo in the compact composition.                          |
| `compact-declaration-deletion` | compact        | deletion, compact-fixture                        | Remove a labeled declaration.                                         |
| `compact-malformed-repair`     | compact        | malformed-state, repair, compact-fixture         | Delete and restore a closing `)`.                                     |
| `argument-deletion`            | representative | deletion, argument, call                         | Remove one argument from the `slider` call.                           |
| `object-property-deletion`     | representative | deletion, nested-edit, object-literal            | Remove one property from the first nested `_pitchwheel` object.       |
| `method-name-replacement`      | representative | replacement, member-expression, method-chain     | Change `lp` to `hp` in the first melody chain.                        |
| `nested-call-edit`             | representative | nested-edit, call, method-chain                  | Edit values inside a nested call used as a `velocity` argument.       |
| `nested-arrow-body-edit`       | representative | nested-edit, arrow-function                      | Edit an argument inside a `layer` arrow body.                         |
| `object-brace-repair`          | representative | malformed-state, repair, object-literal          | Delete and restore the closing `}` of an object literal.              |
| `string-quote-repair`          | compact        | malformed-state, repair, string, compact-fixture | Delete and restore a closing `"` through an unterminated string.      |
| `array-bracket-repair`         | representative | malformed-state, repair, array, nested-edit      | Delete and restore a closing `]` inside the `arrange` call.           |
| `mini-token-edit`              | mini           | replacement, mini-token                          | Replace a step token inside a recognized mini pattern string.         |
| `mini-delimiter-repair`        | mini           | malformed-state, repair, mini-delimiter          | Delete and restore the closing bracket of a nested mini subsequence.  |
| `mini-operator-edit`           | mini           | replacement, mini-operator                       | Change the numeric amount of a fast operator on a nested group.       |
| `mini-nested-group-edit`       | mini           | nested-edit, mini-group                          | Edit a step inside a subsequence nested in a slow sequence.           |
| `surrounding-js-edit`          | mini           | replacement, surrounding-js                      | Change a JavaScript method argument beside a mini pattern.            |
| `mini-malformed-intermediate`  | mini           | malformed-state, repair, mini-operator           | Delete and restore a fast-operator amount.                            |
| `mini-template-token-edit`     | mini           | replacement, mini-template                       | Replace a step inside a substitution-free template pattern.           |
| `mini-substitution-edit`       | mini           | replacement, mini-template, substitution         | Rename an identifier inside a template substitution.                  |

These 29 sequences cover insertion, deletion, replacement, nested edits, and temporary malformed states. Deletion coverage spans whole declarations, labeled statements, chain methods, call arguments, and nested object properties. Replacement coverage spans string contents, template contents, binding identifiers, member-expression method names, numeric literals, and mini-notation tokens and operator amounts. Nested-edit coverage spans object literals, nested call arguments, arrow-function bodies, array elements inside `arrange`, and mini subsequences inside slow sequences. Malformed-state coverage spans missing call parentheses, missing object braces, unterminated strings, missing array brackets, and incomplete mini delimiters and operators. Each sequence ends in a complete source, which the harness now enforces.

## Running comparisons

`make test-incremental` replays every sequence one edit at a time. After each edit it compares the incremental parse tree (all edits through that step applied to the original fixture) against a fresh parse of the source at that step. This checks intermediate states, including malformed ones, rather than only the final source. The summary reports both all step comparisons and the final-source comparison separately, so final-state equivalence is explicit. Set `INCREMENTAL_FILTER` to an exact category name or a substring of a sequence ID to run a subset, for example `make test-incremental INCREMENTAL_FILTER=malformed-state`. Category filters are exact matches; IDs are substring matches.

See [incremental equivalence test procedure](incremental-equivalence-procedure.md) for the full comparison procedure, pass/fail rules, output format, and limitations.

# Mini-notation syntax tree contract

This document records the public mini-notation syntax nodes and fields exposed by the Tree-sitter Strudel grammar. It is intentionally limited to syntax recognition; semantic analysis, type inference, symbol resolution, mini-notation evaluation, and LSP behavior remain out of scope.

## Syntax

Mini-notation is recognized inside double-quoted strings and untagged template literals. The following forms have explicit syntax nodes; each example is covered by a corpus case listed in the traceability table below.

| Form                       | Example                  | Node                                                                      |
| -------------------------- | ------------------------ | ------------------------------------------------------------------------- |
| Step sequence              | `"bd sd"`                | `mini_pattern` → `mini_sequence` → `mini_step`                            |
| Rest                       | `"bd ~ sd"`              | `mini_rest`                                                               |
| Nested subsequence         | `"bd [sd cp]"`           | `mini_subsequence`                                                        |
| Slow sequence              | `"<bd sd>"`              | `mini_slow_sequence`                                                      |
| Polymeter                  | `"{bd sd, hh}%4"`        | `mini_polymeter` with optional `steps`                                    |
| Stack                      | `"bd, hh"`               | `mini_stack`                                                              |
| Choice                     | `"bd \| hh"`             | `mini_choice`                                                             |
| Feet                       | `"bd . hh"`              | `mini_feet`                                                               |
| Operators                  | `"bd*4/2@3!2?"`          | `mini_fast`, `mini_slow`, `mini_weight`, `mini_replicate`, `mini_degrade` |
| Euclidean / seg rhythm     | `"bd(3,8,2)"`, `"bd(2)"` | `mini_euclidean` with `pulse`, optional `step` and `rotation`             |
| Tail/list                  | `"a:b"`                  | `mini_tail`                                                               |
| Range                      | `"0 .. 4"`               | `mini_range`                                                              |
| Step marker                | `"^bd sd"`               | `mini_sequence.step_marker`                                               |
| Substitution-free template | `` `bd <sd cp>` ``       | `mini_pattern` through the template's `pattern` field                     |
| Interpolated template      | `` `bd ${voice} sd` ``   | `template_chars` plus `template_substitution`                             |

## Recognition

Double-quoted strings and untagged template literals are recognized as mini-notation. Single-quoted strings, tagged templates, object keys, and module specifiers remain ordinary JavaScript. Recognition is delimiter-based: no Strudel API function name is hardcoded into the grammar.

Recognized strings and substitution-free untagged templates expose their mini structure through the `pattern` field as a single `mini_pattern` node. Untagged templates containing `${...}` are parsed conservatively: static text is exposed as `template_chars` children and each `${...}` as a `template_substitution` field, with no mini structure invented across a substitution boundary.

## Escaping

Raw JavaScript escape sequences are preserved as source text and are never decoded, normalized, or rewritten. Escaped string delimiters (`\"`, `` \` ``), escaped substitutions (`\${`), escaped backslashes, tabs, newlines, and unicode escapes remain part of the recognized literal's text. An escaped `\$` followed by `{...}` is not a template substitution; the brace group is still exposed as mini syntax. See `test/corpus/mini_notation_escapes.txt`.

## Public nodes and fields

| Node                    | Fields                                                       | Query capture         |
| ----------------------- | ------------------------------------------------------------ | --------------------- |
| `mini_pattern`          | `body`                                                       | —                     |
| `mini_stack`            | `element` (repeated)                                         | `@mini.stack`         |
| `mini_choice`           | `element` (repeated)                                         | `@mini.choice`        |
| `mini_feet`             | `element` (repeated)                                         | —                     |
| `mini_sequence`         | `step_marker` (optional), `element` (repeated)               | —                     |
| `mini_subsequence`      | `body`                                                       | —                     |
| `mini_slow_sequence`    | `body`                                                       | `@mini.slow_sequence` |
| `mini_polymeter`        | `body`, `steps` (optional)                                   | `@mini.polymeter`     |
| `mini_step`             | none                                                         | —                     |
| `mini_rest`             | none                                                         | —                     |
| `mini_number`           | none                                                         | `@number`             |
| `mini_fast`             | `operand`, `amount`                                          | —                     |
| `mini_slow`             | `operand`, `amount`                                          | —                     |
| `mini_weight`           | `operand`, `amount`                                          | —                     |
| `mini_replicate`        | `operand`, `amount`                                          | —                     |
| `mini_degrade`          | `operand`, `amount` (optional)                               | —                     |
| `mini_euclidean`        | `operand`, `pulse`, `step` (optional), `rotation` (optional) | `@mini.euclidean`     |
| `mini_tail`             | `operand`, `element`                                         | `@mini.tail`          |
| `mini_range`            | `operand`, `element`                                         | `@mini.range`         |
| `template_chars`        | none                                                         | —                     |
| `template_substitution` | `expression`                                                 | —                     |

Operator, delimiter, and bracket tokens keep the generic `@operator`, `@punctuation.delimiter`, and `@punctuation.bracket` captures. See [highlight captures](highlight-captures.md) for the full query contract.

## Node and field notes

- `mini_sequence.step_marker` is present when a leading `^` marks the sequence.
- `mini_polymeter.steps` is present when a `%steps` value is supplied.
- `mini_degrade.amount`, `mini_euclidean.step`, and `mini_euclidean.rotation` are optional; bare `?` and bare `@`/`_` are valid, while `!` requires an amount.
- `mini_euclidean` covers upstream `(p)`, `(p,s)`, and `(p,s,r)` forms, with optional commas and sequence-valued parameters such as `bd(3 5,8 16)`. Upstream maps the single-parameter form `(p)` to `seg` at runtime; the CST keeps one syntax node with an absent `step` field instead of encoding that semantic distinction.
- Operator nodes nest left-to-right to preserve source order.
- `mini_number` is used for numeric operator and Euclidean operands. Numeric atoms in ordinary slice position remain `mini_step`.
- `mini_tail` and `mini_range` operands and elements may be operated slices, including nested operators and containers.
- Unmatched delimiters and incomplete operators are localized by Tree-sitter's generic `ERROR` and `MISSING` recovery; no mini-specific error node types are introduced.

## Research inventory status and traceability

| Construct                                                                                                 | Status         | Corpus evidence                                                                        | Docs / queries                          | Notes                                                                    |
| --------------------------------------------------------------------------------------------------------- | -------------- | -------------------------------------------------------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------ |
| Sequences, steps, rests, nested groups                                                                    | Implemented    | `mini_notation_recognition.txt`, `mini_notation_invalid.txt`                           | this document                           | Core recognized mini-notation                                            |
| `<...>` slow sequences                                                                                    | Implemented    | `mini_notation_recognition.txt`                                                        | `@mini.slow_sequence`                   | `mini_slow_sequence`                                                     |
| `{...}` polymeter with `%steps`                                                                           | Implemented    | `mini_notation_recognition.txt`                                                        | `@mini.polymeter`                       | `mini_polymeter`                                                         |
| `,` stack, `\|` choice, `.` feet                                                                          | Implemented    | `mini_notation_recognition.txt`                                                        | `@mini.stack`, `@mini.choice`           | Dedicated nodes                                                          |
| `*`, `/`, `@`/`_`, `!`, `?`                                                                               | Implemented    | `mini_notation_operators.txt`, `mini_notation_operators_invalid.txt`                   | `@operator`                             | Dedicated operator nodes                                                 |
| `(p)`, `(p,s)`, `(p,s,r)` Euclidean / seg syntax                                                          | Implemented    | `mini_notation_euclidean.txt`, `mini_notation_euclidean_invalid.txt`                   | `@mini.euclidean`                       | Optional `step`/`rotation`, numeric, patterned, and sequenced parameters |
| `:` tail/list                                                                                             | Implemented    | `mini_notation_tail_range_markers.txt`, `mini_notation_tail_range_markers_invalid.txt` | `@mini.tail`                            | `mini_tail`                                                              |
| `..` range                                                                                                | Implemented    | `mini_notation_tail_range_markers.txt`, `mini_notation_tail_range_markers_invalid.txt` | `@mini.range`                           | `mini_range`                                                             |
| `^` step markers                                                                                          | Implemented    | `mini_notation_tail_range_markers.txt`                                                 | this document                           | `mini_sequence.step_marker`                                              |
| Patterned operands                                                                                        | Implemented    | `mini_notation_operators.txt`, `mini_notation_euclidean.txt`                           | this document                           | Fast, slow, tail, range, and Euclidean positions                         |
| Negative Euclidean parameters                                                                             | Implemented    | `mini_notation_euclidean.txt`                                                          | this document                           | Via `mini_number`                                                        |
| Repeated `!`                                                                                              | Implemented    | `mini_notation_operators.txt`                                                          | this document                           | Nested `mini_replicate` nodes                                            |
| Bare weight operators                                                                                     | Implemented    | `mini_notation_operators.txt`                                                          | this document                           | Optional `amount`                                                        |
| Exponent-capable numeric operands                                                                         | Implemented    | `mini_notation_operators.txt`                                                          | `@number`                               | `mini_number`                                                            |
| Substitution-free untagged templates                                                                      | Implemented    | `templates.txt`                                                                        | this document                           | Full `mini_pattern` parsing through the `pattern` field                  |
| Interpolated untagged templates                                                                           | Implemented    | `templates.txt`, `modern_javascript_constructs.txt`                                    | this document                           | Conservative `template_chars` and `template_substitution` chunks         |
| Raw escape preservation                                                                                   | Implemented    | `mini_notation_escapes.txt`                                                            | this document                           | No decoding or normalization                                             |
| JavaScript protection                                                                                     | Implemented    | `mini_notation_protection.txt`, `mini_notation_integration.txt`                        | this document                           | Single quotes, tags, object keys, module specifiers                      |
| Malformed and incomplete patterns                                                                         | Implemented    | `recovery_mini_notation.txt`                                                           | this document                           | Generic `ERROR`/`MISSING` recovery                                       |
| Incremental editing                                                                                       | Implemented    | `test/fixtures/incremental_sequences.json`                                             | `docs/incremental-editing-sequences.md` | 29 sequences, fresh/incremental equivalence                              |
| Benchmark stress inputs                                                                                   | Implemented    | `benchmarks/fixtures/manifest.json`                                                    | `docs/benchmarking.md`                  | Six mini fixture variants                                                |
| Experimental Haskellish parser                                                                            | Deferred       | —                                                                                      | `docs/roadmap.md` deferrals             | Separate embedded syntax                                                 |
| `cat[...]`, `setcps`, `setbpm`, `hush`                                                                    | Deferred       | —                                                                                      | `docs/roadmap.md` deferrals             | Experimental upstream commands                                           |
| Tagged `tidal` templates                                                                                  | Deferred       | —                                                                                      | `docs/roadmap.md` deferrals             | Requires semantic/tag handling                                           |
| Mondo notation                                                                                            | Deferred       | —                                                                                      | `docs/roadmap.md` deferrals             | Separate notation system                                                 |
| Alias and user-defined pattern functions                                                                  | Deferred       | —                                                                                      | `docs/roadmap.md` deferrals             | Requires semantic analysis                                               |
| Object shorthand, object destructuring, rest/spread arguments, default imports, logical/nullish operators | Not applicable | —                                                                                      | —                                       | Outside current mini-notation syntax inventory                           |

## Provenance

Syntax facts were derived from `uzu/strudel` at the pinned commit `5ae98ffd7643cfd28148e4712f7147e044999daa`, specifically `packages/mini/krill.pegjs`, `packages/mini/mini.mjs`, upstream mini tests, and the official mini-notation documentation. No upstream parser code was copied; the grammar rules were written independently against those sources. Upstream `@strudel/mini` is `AGPL-3.0-or-later`, and this repository is now `AGPL-3.0-or-later`, aligned with the official Strudel packages.

## Current limitations

- Adjacent dots stay inside a step (`0..4`, `a..b`), while whitespace-separated dots form a `mini_range` (`0 .. 4`).
- Mini structure is not invented across `${...}` substitution boundaries; interpolated templates expose only static chunks and substitutions. Escaped characters are preserved as raw source text and are never decoded or rewritten.
- Unmatched delimiters and dangling operators rely on generic Tree-sitter recovery. They are localized inside the recognized literal, but the tree does not attach a dedicated error marker to every incomplete construct.
- Experimental Haskellish parser syntax, `cat[...]`, `setcps`, `setbpm`, `hush`, tagged `tidal` templates, mondo notation, and alias recognition remain deferred.

# Mini-notation syntax tree contract

This document records the public mini-notation syntax nodes and fields exposed by the Tree-sitter Strudel grammar. It is intentionally limited to syntax recognition; semantic analysis, type inference, symbol resolution, mini-notation evaluation, and LSP behavior remain out of scope.

## Recognized containers

Double-quoted strings and untagged template literals are recognized as mini-notation. Single-quoted strings and tagged templates remain ordinary JavaScript. Object keys and module specifiers also remain ordinary JavaScript strings.

## Public nodes and fields

| Node                 | Fields                                            |
| -------------------- | ------------------------------------------------- |
| `mini_pattern`       | `body`                                            |
| `mini_stack`         | `element` (repeated)                              |
| `mini_choice`        | `element` (repeated)                              |
| `mini_feet`          | `element` (repeated)                              |
| `mini_sequence`      | `step_marker` (optional), `element` (repeated)    |
| `mini_subsequence`   | `body`                                            |
| `mini_slow_sequence` | `body`                                            |
| `mini_polymeter`     | `body`, `steps` (optional)                        |
| `mini_step`          | none                                              |
| `mini_rest`          | none                                              |
| `mini_number`        | none                                              |
| `mini_fast`          | `operand`, `amount`                               |
| `mini_slow`          | `operand`, `amount`                               |
| `mini_weight`        | `operand`, `amount`                               |
| `mini_replicate`     | `operand`, `amount`                               |
| `mini_degrade`       | `operand`, `amount` (optional)                    |
| `mini_euclidean`     | `operand`, `pulse`, `step`, `rotation` (optional) |
| `mini_tail`          | `operand`, `element`                              |
| `mini_range`         | `operand`, `element`                              |

Recognized strings expose their mini structure through the `pattern` field. Recognized templates expose mini structure through repeated `element` fields, plus `text` and `substitution` fields.

## Node and field notes

- `mini_sequence.step_marker` is present when a leading `^` marks the sequence.
- `mini_polymeter.steps` is present when a `%steps` value is supplied.
- `mini_degrade.amount` and `mini_euclidean.rotation` are optional.
- Operator nodes nest left-to-right to preserve source order.
- `mini_number` is used for numeric operator operands. Numeric atoms in ordinary slice position remain `mini_step`.
- `mini_tail` and `mini_range` operands and elements may be operated slices, including nested operators and containers.

## Current limitations

- Negative Euclidean parameters are not supported.
- Patterned Euclidean parameters are not supported.
- Repeated `!`, bare weight operators, and documented numeric operand forms beyond the implemented numeric pattern remain deferred.
- Range tokenization for forms such as `0..4` versus `0 .. 4` remains subject to Phase 3 work.
- Patterned operands for operators remain deferred.
- Experimental Haskellish parser syntax, `cat[...]`, `setcps`, `setbpm`, `hush`, tagged `tidal` templates, mondo notation, and alias recognition remain deferred.

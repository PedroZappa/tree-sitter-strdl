# Mini-notation syntax tree contract

This document records the public mini-notation syntax nodes and fields exposed by the Tree-sitter Strudel grammar. It is intentionally limited to syntax recognition; semantic analysis, type inference, symbol resolution, mini-notation evaluation, and LSP behavior remain out of scope.

## Recognized containers

Double-quoted strings and untagged template literals are recognized as mini-notation. Single-quoted strings and tagged templates remain ordinary JavaScript. Object keys and module specifiers also remain ordinary JavaScript strings.

## Public nodes and fields

| Node                    | Fields                                            |
| ----------------------- | ------------------------------------------------- |
| `mini_pattern`          | `body`                                            |
| `mini_stack`            | `element` (repeated)                              |
| `mini_choice`           | `element` (repeated)                              |
| `mini_feet`             | `element` (repeated)                              |
| `mini_sequence`         | `step_marker` (optional), `element` (repeated)    |
| `mini_subsequence`      | `body`                                            |
| `mini_slow_sequence`    | `body`                                            |
| `mini_polymeter`        | `body`, `steps` (optional)                        |
| `mini_step`             | none                                              |
| `mini_rest`             | none                                              |
| `mini_number`           | none                                              |
| `mini_fast`             | `operand`, `amount`                               |
| `mini_slow`             | `operand`, `amount`                               |
| `mini_weight`           | `operand`, `amount`                               |
| `mini_replicate`        | `operand`, `amount`                               |
| `mini_degrade`          | `operand`, `amount` (optional)                    |
| `mini_euclidean`        | `operand`, `pulse`, `step`, `rotation` (optional) |
| `mini_tail`             | `operand`, `element`                              |
| `mini_range`            | `operand`, `element`                              |
| `template_chars`        | none                                              |
| `template_substitution` | `expression`                                      |

Recognized strings and substitution-free untagged templates expose their mini structure through the `pattern` field as a single `mini_pattern` node. Untagged templates containing `${...}` are parsed conservatively: static text is exposed as `template_chars` children and each `${...}` as a `template_substitution` field, with no mini structure invented across a substitution boundary.

## Node and field notes

- `mini_sequence.step_marker` is present when a leading `^` marks the sequence.
- `mini_polymeter.steps` is present when a `%steps` value is supplied.
- `mini_degrade.amount` and `mini_euclidean.rotation` are optional.
- Operator nodes nest left-to-right to preserve source order.
- `mini_number` is used for numeric operator operands. Numeric atoms in ordinary slice position remain `mini_step`.
- `mini_tail` and `mini_range` operands and elements may be operated slices, including nested operators and containers.

## Research inventory status

| Construct                                                                                                 | Status         | Notes                                                            |
| --------------------------------------------------------------------------------------------------------- | -------------- | ---------------------------------------------------------------- |
| Sequences, steps, rests, nested groups                                                                    | Implemented    | Core recognized mini-notation                                    |
| `<...>` slow sequences                                                                                    | Implemented    | `mini_slow_sequence`                                             |
| `{...}` polymeter with `%steps`                                                                           | Implemented    | `mini_polymeter`                                                 |
| `,` stack, `\|` choice, `.` feet                                                                          | Implemented    | Dedicated nodes                                                  |
| `*`, `/`, `@`/`_`, `!`, `?`                                                                               | Implemented    | Dedicated operator nodes                                         |
| `(p,s,r?)` Euclidean syntax                                                                               | Implemented    | `mini_euclidean`; simple numeric and patterned parameters        |
| `:` tail/list                                                                                             | Implemented    | `mini_tail`                                                      |
| `..` range                                                                                                | Implemented    | `mini_range`                                                     |
| `^` step markers                                                                                          | Implemented    | `mini_sequence.step_marker`                                      |
| Patterned operands                                                                                        | Implemented    | Fast, slow, tail, range, and Euclidean positions                 |
| Negative Euclidean parameters                                                                             | Implemented    | Via `mini_number`                                                |
| Repeated `!`                                                                                              | Implemented    | Nested `mini_replicate` nodes                                    |
| Bare weight operators                                                                                     | Implemented    | Optional `amount`                                                |
| Exponent-capable numeric operands                                                                         | Implemented    | `mini_number`                                                    |
| Substitution-free untagged templates                                                                      | Implemented    | Full `mini_pattern` parsing through the `pattern` field          |
| Interpolated untagged templates                                                                           | Implemented    | Conservative `template_chars` and `template_substitution` chunks |
| Experimental Haskellish parser                                                                            | Deferred       | Separate embedded syntax                                         |
| `cat[...]`, `setcps`, `setbpm`, `hush`                                                                    | Deferred       | Experimental upstream commands                                   |
| Tagged `tidal` templates                                                                                  | Deferred       | Requires semantic/tag handling                                   |
| Mondo notation                                                                                            | Deferred       | Separate notation system                                         |
| Alias and user-defined pattern functions                                                                  | Deferred       | Requires semantic analysis                                       |
| Object shorthand, object destructuring, rest/spread arguments, default imports, logical/nullish operators | Not applicable | Outside current mini-notation syntax inventory                   |

## Current limitations

- Range tokenization for forms such as `0..4` versus `0 .. 4` follows the upstream whitespace rule.
- Mini structure is not invented across `${...}` substitution boundaries; interpolated templates expose only static chunks and substitutions. Escaped characters are preserved as raw source text and are never decoded or rewritten.
- Experimental Haskellish parser syntax, `cat[...]`, `setcps`, `setbpm`, `hush`, tagged `tidal` templates, mondo notation, and alias recognition remain deferred.

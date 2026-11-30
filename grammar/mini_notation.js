/**
 * Mini-notation rules for Strudel.
 *
 * Syntax facts are derived from uzu/strudel at commit
 * 98b71bcb4d55fce58e562a4940494c23678cfa7a, specifically
 * packages/mini/krill.pegjs and the official mini-notation documentation.
 * No upstream parser code is copied here.
 *
 * This phase covers steps, rests, sequences, and nested subsequences. Operator
 * syntax is deliberately represented as opaque step content until Phase 2
 * introduces explicit operator nodes.
 */

/**
 * Initial steps consume runs of characters that are not whitespace, container
 * delimiters, string/template delimiters, template-substitution starts, or bare
 * backslashes. Backslash-prefixed characters remain part of the same step so
 * escaped JavaScript string delimiters do not terminate the literal early.
 * Operator syntax remains opaque until Phase 2 introduces explicit nodes.
 */
const ESCAPED_CHARACTER = /\\./u;
const STEP_CHARACTER = /[^\s\[\]"`$<>%,{}\\]/u;

module.exports = {
  mini_pattern: ($) => field("body", $.mini_sequence),

  mini_sequence: ($) =>
    repeat1(
      choice(
        field("element", $.mini_step),
        field("element", $.mini_rest),
        field("element", $.mini_subsequence),
        field("element", $.mini_slow_sequence),
        field("element", $.mini_polymeter),
      ),
    ),

  mini_step: () =>
    token(
      prec(
        2,
        seq(
          choice(ESCAPED_CHARACTER, STEP_CHARACTER),
          repeat(choice(ESCAPED_CHARACTER, STEP_CHARACTER)),
        ),
      ),
    ),

  mini_rest: () => token(prec(3, choice("~", "-"))),

  mini_subsequence: ($) =>
    seq("[", field("body", $.mini_pattern), "]"),

  mini_slow_sequence: ($) =>
    seq("<", field("body", $.mini_pattern), ">"),

  mini_polymeter: ($) =>
    seq(
      "{",
      field("body", seq($.mini_pattern, repeat(seq(",", $.mini_pattern)))),
      "}",
      optional(seq("%", field("steps", $.mini_step))),
    ),
};

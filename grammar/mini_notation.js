/**
 * Mini-notation rules for Strudel.
 *
 * Syntax facts are derived from uzu/strudel at commit
 * 98b71bcb4d55fce58e562a4940494c23678cfa7a, specifically
 * packages/mini/krill.pegjs and the official mini-notation documentation.
 * No upstream parser code is copied here.
 *
 * This phase covers steps, rests, sequences, nested subsequences, stacks,
 * choices, feet, slow sequences, and polymeters. Operator syntax is deliberately
 * represented as opaque step content until later Phase 2 work introduces
 * explicit operator nodes.
 */

/**
 * Initial steps consume runs of characters that are not whitespace, container
 * delimiters, string/template delimiters, template-substitution starts, or bare
 * backslashes. Backslash-prefixed characters remain part of the same step so
 * escaped JavaScript string delimiters do not terminate the literal early.
 * Operator syntax remains opaque until later Phase 2 work introduces explicit
 * nodes.
 *
 * A period remains valid inside a step, as upstream step characters allow it,
 * but a token consisting only of periods is not a step. A standalone period has
 * higher lexical precedence and is consumed as the feet separator instead.
 */
const ESCAPED_CHARACTER = /\\./u;
const STEP_CHARACTER = /[^\s\[\]"`$<>%,{}|\\]/u;
const NON_DOT_STEP_CHARACTER = /[^\s\[\]"`$<>%,{}|.\\]/u;
const FEET_SEPARATOR = token(prec(3, "."));

module.exports = {
  mini_pattern: ($) =>
    field(
      "body",
      choice($.mini_stack, $.mini_choice, $.mini_feet, $.mini_sequence),
    ),

  mini_stack: ($) =>
    seq(
      field("element", $.mini_sequence),
      repeat1(seq(",", field("element", $.mini_sequence))),
    ),

  mini_choice: ($) =>
    seq(
      field("element", $.mini_sequence),
      repeat1(seq("|", field("element", $.mini_sequence))),
    ),

  mini_feet: ($) =>
    seq(
      field("element", $.mini_sequence),
      repeat1(seq(FEET_SEPARATOR, field("element", $.mini_sequence))),
    ),

  // Right associativity keeps an adjacent element in the current sequence
  // instead of reducing early in separator-delimited and template contexts.
  mini_sequence: ($) =>
    prec.right(
      repeat1(
        choice(
          field("element", $.mini_step),
          field("element", $.mini_rest),
          field("element", $.mini_subsequence),
          field("element", $.mini_slow_sequence),
          field("element", $.mini_polymeter),
        ),
      ),
    ),

  mini_step: () =>
    token(
      prec(
        2,
        seq(
          repeat(choice(ESCAPED_CHARACTER, STEP_CHARACTER)),
          choice(ESCAPED_CHARACTER, NON_DOT_STEP_CHARACTER),
          repeat(choice(ESCAPED_CHARACTER, STEP_CHARACTER)),
        ),
      ),
    ),

  mini_rest: () => token(prec(3, choice("~", "-"))),

  mini_subsequence: ($) => seq("[", field("body", $.mini_pattern), "]"),

  mini_slow_sequence: ($) =>
    seq(
      "<",
      field("body", $.mini_sequence),
      repeat(seq(",", field("body", $.mini_sequence))),
      ">",
    ),

  mini_polymeter: ($) =>
    seq(
      "{",
      field("body", $.mini_sequence),
      repeat(seq(",", field("body", $.mini_sequence))),
      "}",
      optional(seq("%", field("steps", $.mini_step))),
    ),
};

/**
 * Mini-notation rules for Strudel.
 *
 * Syntax facts are derived from uzu/strudel at commit
 * 98b71bcb4d55fce58e562a4940494c23678cfa7a, specifically
 * packages/mini/krill.pegjs and the official mini-notation documentation.
 * No upstream parser code is copied here.
 *
 * This phase covers steps, rests, sequences, nested subsequences, stacks,
 * choices, feet, slow sequences, polymeters, and numeric postfix operators.
 * Operator forms that require later Phase 2 or Phase 3 work remain deferred.
 */

/**
 * Initial steps consume runs of characters that are not whitespace, container
 * delimiters, string/template delimiters, template-substitution starts, or bare
 * backslashes. Backslash-prefixed characters remain part of the same step so
 * escaped JavaScript string delimiters do not terminate the literal early.
 * Characters that introduce postfix operators are excluded from step content.
 *
 * A period remains valid inside a step, as upstream step characters allow it,
 * but a token consisting only of periods is not a step. A standalone period has
 * higher lexical precedence and is consumed as the feet separator instead.
 *
 * Underscore is both a step character and a weight operator. It remains in step
 * content so tokens such as `bd_sd` stay single steps, while the higher
 * precedence operator token lets a standalone `_2` modify a preceding slice.
 */
const ESCAPED_CHARACTER = /\\./u;
const STEP_CHARACTER = /[^\s\[\]"`$<>%,{}|@*\/!?\\]/u;
const NON_DOT_STEP_CHARACTER = /[^\s\[\]"`$<>%,{}|.@*\/!?\\]/u;
const COMMENT_MARKER = choice("//", "/*", "*/");
const FEET_SEPARATOR = token(prec(3, "."));
const WEIGHT_OPERATOR = token(prec(4, "_"));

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
    prec.right(repeat1(field("element", $._mini_slice))),

  // A slice is the syntactic unit that postfix operators modify. Operators are
  // included here so chains nest in source order, for example `bd@2*3?`.
  _mini_slice: ($) =>
    choice(
      $.mini_step,
      $.mini_rest,
      $.mini_subsequence,
      $.mini_slow_sequence,
      $.mini_polymeter,
      $.mini_weight,
      $.mini_replicate,
      $.mini_degrade,
      $.mini_fast,
      $.mini_slow,
    ),

  mini_weight: ($) =>
    seq(
      field("slice", $._mini_slice),
      choice("@", WEIGHT_OPERATOR),
      field("operand", $.mini_number),
    ),

  mini_replicate: ($) =>
    seq(
      field("slice", $._mini_slice),
      "!",
      field("operand", $.mini_number),
    ),

  mini_degrade: ($) =>
    seq(
      field("slice", $._mini_slice),
      "?",
      optional(field("operand", $.mini_number)),
    ),

  mini_fast: ($) =>
    seq(field("slice", $._mini_slice), "*", field("operand", $.mini_number)),

  mini_slow: ($) =>
    seq(field("slice", $._mini_slice), "/", field("operand", $.mini_number)),

  // Numeric operands are recognized only in operator position. Numeric atoms
  // in normal slice position remain mini_step nodes.
  mini_number: () => token.immediate(prec(4, /\d+(?:\.\d+)?/)),

  mini_step: () =>
    token(
      prec(
        2,
        choice(
          seq(
            repeat(choice(ESCAPED_CHARACTER, STEP_CHARACTER)),
            choice(ESCAPED_CHARACTER, NON_DOT_STEP_CHARACTER),
            repeat(choice(ESCAPED_CHARACTER, STEP_CHARACTER)),
          ),
          // Comment markers are ordinary pattern text, not JavaScript
          // comments. Keeping them inside the step token prevents the global
          // comment extra from consuming them inside recognized literals.
          COMMENT_MARKER,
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

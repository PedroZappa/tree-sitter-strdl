/**
 * Mini-notation rules for Strudel.
 *
 * Syntax facts are derived from uzu/strudel at commit
 * 5ae98ffd7643cfd28148e4712f7147e044999daa, specifically
 * packages/mini/krill.pegjs, packages/mini/mini.mjs, upstream mini tests,
 * and the official mini-notation documentation.
 * No upstream parser code is copied here.
 *
 * This module covers recognized mini patterns: steps, rests, sequences,
 * nested subsequences, stacks, choices, feet, slow sequences, polymeters,
 * postfix operators, Euclidean and seg forms, tail/list, and range syntax.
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
const STEP_CHARACTER = /[^\s\[\]"`$<>%,{}()|@*\/!?:\\]/u;
const NON_DOT_STEP_CHARACTER = /[^\s\[\]"`$<>%,{}()|.@*\/!?:\\]/u;
const DOT_STEP_START = /\.[0-9A-Za-z_~#^-]/u;
const COMMENT_MARKER = choice("//", "/*", "*/");
const FEET_SEPARATOR = token(prec(3, "."));
const RANGE_OPERATOR = token(prec(4, ".."));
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
    prec.right(
      seq(
        optional(field("step_marker", "^")),
        repeat1(field("element", $._mini_operated_slice)),
      ),
    ),

  _mini_operated_slice: ($) => $._mini_slice,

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
      $.mini_euclidean,
      $.mini_tail,
      $.mini_range,
    ),

  mini_weight: ($) =>
    seq(
      field("operand", $._mini_operated_slice),
      choice("@", WEIGHT_OPERATOR),
      optional(field("amount", $.mini_number)),
    ),

  mini_replicate: ($) =>
    seq(
      field("operand", $._mini_operated_slice),
      "!",
      field("amount", $.mini_number),
    ),

  mini_degrade: ($) =>
    seq(
      field("operand", $._mini_operated_slice),
      "?",
      optional(field("amount", $.mini_number)),
    ),

  mini_fast: ($) =>
    prec.left(
      1,
      seq(
        field("operand", $._mini_operated_slice),
        "*",
        field(
          "amount",
          choice(alias($.mini_number, $.mini_number), $._mini_operated_slice),
        ),
      ),
    ),

  mini_slow: ($) =>
    prec.left(
      1,
      seq(
        field("operand", $._mini_operated_slice),
        "/",
        field(
          "amount",
          choice(alias($.mini_number, $.mini_number), $._mini_operated_slice),
        ),
      ),
    ),

  // Upstream `op_bjorklund` accepts a sequence for each parameter and makes
  // the comma, step, and rotation optional: `(p)`, `(p,s)`, and `(p,s,r)`.
  // Upstream maps `(p)` to `seg`, while `(p,s)` and `(p,s,r)` map to
  // `euclid`/`euclidRot`. Grammar nodes stay syntax-only, so all forms share
  // `mini_euclidean` with an optional `step` field.
  mini_euclidean: ($) =>
    prec.left(
      1,
      seq(
        field("operand", $._mini_operated_slice),
        "(",
        field("pulse", $._mini_euclidean_argument),
        optional(
          seq(
            ",",
            optional(
              choice(
                seq(
                  field("step", $._mini_euclidean_argument),
                  optional(
                    seq(
                      ",",
                      optional(field("rotation", $._mini_euclidean_argument)),
                    ),
                  ),
                ),
                seq(
                  ",",
                  optional(field("rotation", $._mini_euclidean_argument)),
                ),
              ),
            ),
          ),
        ),
        ")",
      ),
    ),

  // Euclidean parameters are upstream `sequence` values: a single operated
  // slice or a whitespace-separated sequence of slices. Requiring at least two
  // elements for the sequence form avoids a conflict with single-slice
  // parameters; aliasing a leading numeric token lets digit-started sequences
  // such as `3 5` work despite `mini_number`'s higher lexical precedence.
  _mini_euclidean_argument: ($) =>
    choice(
      $.mini_number,
      $._mini_operated_slice,
      alias($._mini_euclidean_sequence, $.mini_sequence),
    ),

  _mini_euclidean_sequence: ($) =>
    prec.right(
      seq(
        field(
          "element",
          choice(alias($.mini_number, $.mini_step), $._mini_operated_slice),
        ),
        repeat1(field("element", $._mini_operated_slice)),
      ),
    ),

  // Upstream `:` is a tail/list operator whose element may be any slice.
  mini_tail: ($) =>
    prec.left(
      1,
      seq(
        field("operand", $._mini_operated_slice),
        ":",
        field("element", $._mini_operated_slice),
      ),
    ),

  // Upstream `..` is a range operator. A dedicated token keeps it distinct
  // from single-dot feet separators while periods inside steps remain opaque.
  mini_range: ($) =>
    prec.left(
      1,
      seq(
        field("operand", $._mini_operated_slice),
        RANGE_OPERATOR,
        field("element", $._mini_operated_slice),
      ),
    ),

  // Numeric operands are recognized only in operator position. Numeric atoms
  // in normal slice position remain mini_step nodes.
  mini_number: () =>
    token.immediate(prec(4, /-?[0-9]+(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/)),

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
          seq(
            DOT_STEP_START,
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

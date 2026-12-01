/**
 * Mini-notation rules for Strudel.
 *
 * Syntax facts are derived from uzu/strudel at commit
 * 98b71bcb4d55fce58e562a4940494c23678cfa7a, specifically
 * packages/mini/krill.pegjs and the official mini-notation documentation.
 * No upstream parser code is copied here.
 *
 * This phase covers steps, rests, sequences, nested subsequences, stacks,
 * choices, feet, slow sequences, polymeters, the core slice operators `*`,
 * `/`, `@`/`_`, `!`, and `?`, numeric Euclidean parameters, tail (`:`),
 * range (`..`), and `^` step markers. Bare/repeated operator forms, negative
 * parameters, and patterned operands remain later phase work.
 */

/**
 * Operator characters are removed from step starts so they can form explicit
 * syntax nodes. They remain valid inside steps where upstream allows them, and
 * the line-comment, block-comment-open, and block-comment-close starts are
 * preserved so comment markers inside pattern strings stay opaque. A `_`
 * followed by another step character can start a step, while a standalone `_`
 * has higher lexical precedence and is consumed as the weight operator after
 * an operand.
 *
 * A period remains valid inside a step, as upstream step characters allow it,
 * but a token consisting only of periods is not a step. A standalone period has
 * higher lexical precedence and is consumed as the feet separator instead.
 */
const ESCAPED_CHARACTER = /\\./u;
const STEP_CHARACTER = /[^\s\[\]"`$<>%,{}()|*\/@!?:\\]/u;
const STEP_START_CHARACTER = /[^\s\[\]"`$<>%,{}()|*\/@!?:.^\\_]/u;
const DOT_STEP_START = /\.[0-9A-Za-z_~#^-]/u;
const UNDERSCORE_STEP_START = /_[^\s\[\]"`$<>%,{}()|*\/@!?:.\\]/u;
const SLASH_STEP_START = /\/(?:\/|\*)/u;
const STAR_STEP_START = /\*\//u;
const FEET_SEPARATOR = token(prec(3, "."));
const RANGE_OPERATOR = token(prec(4, ".."));
const WEIGHT_UNDERSCORE = token(prec(3, "_"));
const MINI_NUMBER_PATTERN = /[0-9]+(?:\.[0-9]+)?/u;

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
  // A leading `^` marks the sequence's step count, matching upstream `_steps`.
  mini_sequence: ($) =>
    prec.right(
      seq(
        optional(field("step_marker", "^")),
        repeat1(field("element", $._mini_operated_slice)),
      ),
    ),

  _mini_slice: ($) =>
    choice(
      $.mini_step,
      $.mini_rest,
      $.mini_subsequence,
      $.mini_slow_sequence,
      $.mini_polymeter,
    ),

  // Operators apply left-to-right to a slice. Nesting the operator nodes keeps
  // that source order explicit in the tree without evaluating the operators.
  _mini_operated_slice: ($) =>
    choice(
      $._mini_slice,
      $.mini_fast,
      $.mini_slow,
      $.mini_weight,
      $.mini_replicate,
      $.mini_degrade,
      $.mini_euclidean,
      $.mini_tail,
      $.mini_range,
    ),

  mini_fast: ($) =>
    seq(
      field("operand", $._mini_operated_slice),
      "*",
      field("amount", alias($._mini_number, $.mini_number)),
    ),

  mini_slow: ($) =>
    seq(
      field("operand", $._mini_operated_slice),
      "/",
      field("amount", alias($._mini_number, $.mini_number)),
    ),

  mini_weight: ($) =>
    seq(
      field("operand", $._mini_operated_slice),
      choice("@", WEIGHT_UNDERSCORE),
      field("amount", alias($._mini_number, $.mini_number)),
    ),

  mini_replicate: ($) =>
    seq(
      field("operand", $._mini_operated_slice),
      "!",
      field("amount", alias($._mini_number, $.mini_number)),
    ),

  mini_degrade: ($) =>
    seq(
      field("operand", $._mini_operated_slice),
      "?",
      optional(field("amount", alias($._mini_number, $.mini_number))),
    ),

  // Upstream uses `(pulse, step, rotation?)`. Simple numeric parameters are
  // covered here; patterned and negative parameters remain Phase 3 work.
  mini_euclidean: ($) =>
    seq(
      field("operand", $._mini_operated_slice),
      "(",
      field("pulse", alias($._mini_number, $.mini_number)),
      ",",
      field("step", alias($._mini_number, $.mini_number)),
      optional(
        seq(
          ",",
          optional(field("rotation", alias($._mini_number, $.mini_number))),
        ),
      ),
      ")",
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

  // Upstream `..` is a range operator whose element may be any slice.
  mini_range: ($) =>
    prec.left(
      1,
      seq(
        field("operand", $._mini_operated_slice),
        RANGE_OPERATOR,
        field("element", $._mini_operated_slice),
      ),
    ),

  _mini_number: () => token(prec(4, MINI_NUMBER_PATTERN)),

  mini_step: () =>
    token(
      prec(
        2,
        choice(
          seq(
            ESCAPED_CHARACTER,
            repeat(choice(ESCAPED_CHARACTER, STEP_CHARACTER)),
          ),
          seq(
            STEP_START_CHARACTER,
            repeat(choice(ESCAPED_CHARACTER, STEP_CHARACTER)),
          ),
          seq(
            UNDERSCORE_STEP_START,
            repeat(choice(ESCAPED_CHARACTER, STEP_CHARACTER)),
          ),
          seq(
            /\.[0-9A-Za-z_~#^-]/u,
            repeat(choice(ESCAPED_CHARACTER, STEP_CHARACTER)),
          ),
          seq(
            SLASH_STEP_START,
            repeat(choice(ESCAPED_CHARACTER, STEP_CHARACTER)),
          ),
          seq(
            STAR_STEP_START,
            repeat(choice(ESCAPED_CHARACTER, STEP_CHARACTER)),
          ),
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

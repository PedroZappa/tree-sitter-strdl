/**
 * Centralized recognition rules for pattern-bearing JavaScript expressions.
 *
 * Recognition follows the current Strudel transpiler: double-quoted literals
 * and untagged template literals are patterns; single-quoted strings and tagged
 * templates are ordinary JavaScript. Object keys and module specifiers use the
 * protected string form so they remain ordinary JavaScript strings.
 */

const DOUBLE_QUOTED_CONTENTS = /[^"\\\n]/;
const SINGLE_QUOTED_CONTENTS = /[^'\\\n]/;
const ESCAPED_CHARACTER = /\\./;

module.exports = {
  // Public aliases keep the established JavaScript node names while exposing
  // mini structure as fields and children on recognized literals.
  _string: ($) =>
    choice(
      alias($._pattern_string, $.string),
      alias($._single_quoted_string, $.string),
    ),

  _pattern_string: ($) =>
    seq('"', optional(field("pattern", $.mini_pattern)), '"'),

  _single_quoted_string: () =>
    seq(
      "'",
      repeat(token(prec(1, choice(SINGLE_QUOTED_CONTENTS, ESCAPED_CHARACTER)))),
      "'",
    ),

  _plain_string: ($) =>
    choice(
      seq(
        '"',
        repeat(
          token(prec(1, choice(DOUBLE_QUOTED_CONTENTS, ESCAPED_CHARACTER))),
        ),
        '"',
      ),
      $._single_quoted_string,
    ),

  _protected_string: ($) => alias($._plain_string, $.string),

  _template_string: ($) => alias($._pattern_template_string, $.template_string),

  _pattern_template_string: ($) =>
    choice(
      $._interpolated_pattern_template_string,
      $._static_pattern_template_string,
    ),

  _mini_template_static_element: ($) =>
    choice(
      field("element", $.mini_step),
      field("element", $.mini_rest),
      field("element", $.mini_subsequence),
      field("element", $.mini_slow_sequence),
      field("element", $.mini_polymeter),
      field("element", $.mini_weight),
      field("element", $.mini_replicate),
      field("element", $.mini_degrade),
      field("element", $.mini_fast),
      field("element", $.mini_slow),
      field("element", $.mini_stack),
      field("element", $.mini_choice),
      field("element", $.mini_feet),
      field("text", token(prec(3, ESCAPED_CHARACTER))),
    ),

  _static_pattern_template_string: ($) =>
    seq("`", repeat($._mini_template_static_element), "`"),

  _interpolated_pattern_template_string: ($) =>
    seq(
      "`",
      $._interpolated_template_start,
      repeat(alias($._template_chars, $.template_chars)),
      repeat1(
        seq(
          field("substitution", $.template_substitution),
          repeat(alias($._template_chars, $.template_chars)),
        ),
      ),
      "`",
    ),

  _plain_template_string: ($) =>
    seq("`", repeat(choice($._template_chars, $.template_substitution)), "`"),

  _protected_template_string: ($) =>
    alias($._plain_template_string, $.template_string),
};

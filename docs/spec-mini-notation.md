# SPEC.md — Strudel Mini-Notation Grammar Implementation

**Project:** `tree-sitter-strudel`  
**Component:** Mini-Notation Grammar  
**Status:** Proposed — Implementation Specification  
**Target:** Latest stable Strudel language syntax  
**Parser technology:** Tree-sitter  
**Implementation language:** Follow the existing repository's language and conventions  
**Primary objective:** Implement comprehensive, syntax-aware mini-notation parsing as an integrated subsystem of the Strudel Tree-sitter grammar.

---

# 1. Project Overview

## 1.1 Purpose

Implement a dedicated mini-notation grammar subsystem within `tree-sitter-strudel`.

Mini-notation is a fundamental part of Strudel's language syntax. It must be represented structurally rather than treated exclusively as opaque string content.

The implementation must allow Tree-sitter to recognize and expose the internal structure of mini-notation expressions embedded in Strudel source code.

The resulting syntax tree must be useful to:

- Syntax highlighting.
- Language Server Protocol (LSP) features.
- Diagnostics.
- Semantic analysis.
- Code completion.
- Formatting.
- Syntax navigation.
- Future language intelligence features.

## 1.2 Architectural decision

Mini-notation must be implemented as a first-class syntactic subsystem of the existing Strudel grammar.

It must have:

- Dedicated grammar rules.
- Dedicated syntax node types.
- Dedicated parser tests.
- Dedicated highlighting queries.
- Dedicated documentation.
- A clearly defined parsing interface and syntax contract.

However, it must remain integrated into the main Tree-sitter Strudel grammar.

**Do not create a second independently generated Tree-sitter parser for mini-notation.**

The mini-notation grammar must be composable with the main Strudel grammar.

## 1.3 Primary objectives

1. Recognize mini-notation in supported Strudel contexts.
2. Parse mini-notation into a meaningful hierarchical syntax tree.
3. Preserve source positions and token boundaries.
4. Support nested expressions.
5. Support all relevant mini-notation constructs.
6. Handle incomplete and malformed expressions.
7. Avoid interpreting arbitrary JavaScript strings as mini-notation.
8. Preserve compatibility with ordinary JavaScript syntax.
9. Expose predictable syntax nodes for downstream tooling.
10. Maintain parser performance.
11. Provide comprehensive grammar tests.
12. Establish a foundation for future language intelligence.

## 1.4 Non-goals

This implementation is not responsible for:

- Executing musical patterns.
- Generating audio.
- Evaluating Strudel expressions.
- Calculating actual musical timing.
- Rendering patterns.
- Optimizing musical expressions.
- Performing runtime semantic validation.
- Replacing the Strudel runtime.
- Implementing the complete Strudel LSP.
- Implementing the Strudel formatter.

The parser must recognize syntax, not execute or interpret musical behaviour.

---

# 2. Research and Language Compatibility

## 2.1 Authoritative language reference

Before implementation, investigate the current Strudel mini-notation implementation and documentation.

Use authoritative Strudel resources, including:

- Official Strudel documentation.
- Official Strudel source code.
- The actual mini-notation parser implementation.
- Existing tests and examples.
- Relevant upstream dependencies.

Do not assume that every feature described in an older tutorial is still supported or that every feature in the current implementation is documented.

## 2.2 Feature inventory

Produce a complete inventory of supported mini-notation constructs before implementing the grammar.

For every construct, document:

- Syntax.
- Meaning at the language level.
- Valid variations.
- Nesting behaviour.
- Whitespace behaviour.
- Escaping behaviour.
- Ambiguities.
- Invalid forms.
- Parser representation.
- Test coverage.

Distinguish between:

1. Officially supported syntax.
2. Legacy syntax.
3. Experimental syntax.
4. Unsupported syntax.
5. Syntax that requires runtime interpretation.

Do not invent grammar rules based on assumptions.

## 2.3 Compatibility target

Target the latest stable Strudel mini-notation implementation at the time development begins.

Document the upstream version or commit used as the compatibility reference.

Future upstream changes must be evaluated against the grammar's supported syntax inventory.

Do not silently introduce incompatible syntax changes.

---

# 3. Architecture

## 3.1 Grammar organization

Mini-notation must have an independently organized set of grammar rules.

Conceptual repository structure:

```text
tree-sitter-strudel/
│
├── grammar.js
│
├── grammar/
│   ├── javascript.js
│   ├── mini_notation.js
│   └── helpers.js
│
├── src/
│   ├── grammar.json
│   ├── node-types.json
│   └── parser.c
│
├── queries/
│   ├── highlights.scm
│   ├── injections.scm
│   └── locals.scm
│
├── test/
│   └── corpus/
│       ├── javascript/
│       └── mini_notation/
│
└── docs/
    └── mini-notation.md
```

This structure is illustrative.

Follow the actual Tree-sitter project architecture and generator requirements.

Do not introduce unnecessary directories or abstraction layers.

## 3.2 Grammar composition

The main Strudel grammar must incorporate mini-notation rules.

The mini-notation rules must not duplicate ordinary JavaScript grammar functionality.

The grammar must distinguish between:

- JavaScript syntax.
- String literal syntax.
- Recognized mini-notation expressions.
- Ordinary string values.
- Other embedded language constructs where applicable.

## 3.3 Syntax boundaries

Mini-notation parsing must operate within clearly defined source boundaries.

The parser must preserve the relationship between:

- The JavaScript expression containing the pattern.
- The string literal containing the mini-notation.
- The internal mini-notation syntax tree.

The outer JavaScript expression must remain structurally valid even when mini-notation is malformed.

---

# 4. Mini-Notation Recognition

## 4.1 General principle

Not every string literal is mini-notation.

The parser must not automatically interpret all JavaScript strings as mini-notation.

Examples:

```javascript
const message = "hello world";

console.log("hello world");

s("bd sd");

note("c3 e3 g3");

sound("sawtooth");
```

The grammar should recognize supported pattern contexts while preserving ordinary strings as ordinary strings.

## 4.2 Known pattern-taking contexts

Investigate and document the functions and APIs that accept mini-notation.

Initial examples include:

```javascript
s("bd sd");
sound("bd sd");
note("c3 e3 g3");
n("0 1 2 3");
```

This list must be verified against the actual Strudel API.

Do not assume that every function accepting a string interprets it as mini-notation.

## 4.3 Recognition strategy

Use a syntax-aware recognition strategy.

The initial implementation should recognize supported syntactic contexts.

However, the architecture must acknowledge that Tree-sitter cannot perform arbitrary semantic inference.

For example:

```javascript
const pattern = s;

pattern("bd sd");
```

A grammar cannot reliably determine that `pattern` refers to `s`.

Do not attempt to solve this problem with increasingly complex grammar heuristics.

Additional recognition of aliases and user-defined pattern functions belongs in the semantic analysis layer of the future LSP.

## 4.4 Recognition extensibility

Keep pattern-taking context definitions organized and documented.

Avoid scattering function-name assumptions across unrelated grammar rules.

If the Tree-sitter grammar requires explicit alternatives, keep them centralized.

---

# 5. Mini-Notation Syntax Coverage

The following sections define the syntax families that must be investigated and implemented.

The examples are illustrative. Verify their exact syntax and behaviour against the authoritative Strudel implementation.

## 5.1 Basic sequences

Recognize sequences of mini-notation elements.

Examples:

```text
bd sd hh cp
```

```text
c3 e3 g3 b3
```

Requirements:

- Recognize individual sequence elements.
- Preserve ordering.
- Support whitespace separation.
- Support nested expressions.
- Support mixed token types.
- Preserve source ranges.

## 5.2 Rests

Recognize rest notation.

Example:

```text
bd ~ sd ~
```

Requirements:

- Expose rests as identifiable syntax nodes.
- Preserve their exact source representation.
- Support rests inside nested groups.
- Support combinations with other operators.

## 5.3 Grouping

Recognize grouped expressions.

Example:

```text
[bd sd]
```

Nested example:

```text
[bd [hh hh]]
```

Requirements:

- Preserve opening and closing delimiters.
- Represent nested groups structurally.
- Support arbitrary valid nesting.
- Detect unmatched delimiters.
- Preserve source positions.

## 5.4 Alternation

Recognize alternation syntax.

Example:

```text
<bd sd hh>
```

Requirements:

- Expose alternation as a dedicated node.
- Represent individual alternatives.
- Support nested sequences.
- Support nested groups.
- Preserve ordering.
- Support valid combinations with other operators.

## 5.5 Repetition

Recognize repetition syntax.

Example:

```text
bd*4
```

Requirements:

- Represent repetition as a dedicated syntax construct.
- Expose the repeated expression.
- Expose the repetition value or expression.
- Support valid nested combinations.
- Preserve the original value.
- Avoid evaluating repetition counts.

## 5.6 Subdivision and grouping operators

Investigate and support the relevant subdivision syntax.

Example:

```text
bd(3,8)
```

Requirements:

- Recognize the complete syntactic structure.
- Preserve operator boundaries.
- Represent numeric parameters.
- Support nested expressions where allowed.
- Distinguish subdivision syntax from ordinary token content.

## 5.7 Euclidean notation

Investigate and support Euclidean rhythm notation.

Examples:

```text
bd(3,8)
```

```text
bd(5,8,2)
```

Requirements:

- Represent the relevant parameters.
- Preserve source ordering.
- Support supported variations.
- Do not calculate rhythm distributions.
- Do not assume all parameter forms are numeric without verifying upstream syntax.

## 5.8 Polymetric and timing-related constructs

Investigate all supported timing-related mini-notation operators.

Examples and syntax must be derived from the current upstream implementation.

Requirements:

- Recognize supported operators.
- Represent their operands.
- Preserve expression structure.
- Distinguish syntax recognition from timing evaluation.

## 5.9 Randomization and probability

Investigate syntax for random selection, probability and conditional event behaviour.

Requirements:

- Recognize supported operators.
- Expose dedicated syntax nodes where justified.
- Preserve operator ordering.
- Represent operands.
- Avoid evaluating random behaviour.

## 5.10 Elongation and duration-related operators

Investigate and implement supported elongation or duration operators.

Requirements:

- Recognize relevant operators.
- Preserve their operands.
- Support valid combinations with sequences and groups.
- Avoid interpreting musical timing.

## 5.11 Nested expressions

Nested syntax must be supported throughout the grammar.

Example:

```text
[bd [hh*4] <sd cp>]
```

Requirements:

- Arbitrary valid nesting.
- Correct parent-child relationships.
- Proper delimiter handling.
- Predictable error recovery.
- Stable source positions.

## 5.12 Other upstream syntax

The implementation must not stop at the examples in this specification.

The research phase must identify every supported mini-notation construct in the compatibility target.

All identified constructs must receive one of the following classifications:

- Implement in initial release.
- Explicitly defer with documented reasons.
- Mark unsupported with a documented compatibility limitation.

The final feature inventory must be complete and traceable to tests.

---

# 6. Syntax Tree Design

## 6.1 General requirements

The resulting syntax tree must be useful for downstream language tooling.

It must not merely identify the entire mini-notation string as one opaque node.

The tree must expose meaningful internal structure.

## 6.2 Suggested node taxonomy

The following is a conceptual starting point:

```text
mini_notation
├── sequence
├── element
├── sound
├── note
├── rest
├── group
├── alternation
├── repetition
├── subdivision
├── euclidean
├── operator
├── modifier
├── parameter
└── expression
```

The actual taxonomy must follow verified Strudel syntax.

Do not introduce redundant nodes simply to make the tree appear more detailed.

## 6.3 Node naming

Node names must:

- Be descriptive.
- Be consistent.
- Represent syntax rather than musical interpretation.
- Avoid ambiguous terminology.
- Remain stable where possible.

## 6.4 Named and anonymous nodes

Use named nodes for meaningful syntactic constructs.

Use anonymous nodes for punctuation and operators when appropriate.

Important delimiters and operators must remain accessible through Tree-sitter's syntax tree.

## 6.5 Source ranges

All syntax nodes must preserve accurate source locations.

The grammar must allow consumers to determine:

- Start byte.
- End byte.
- Start row and column.
- End row and column.
- Parent syntax node.
- Relevant delimiters.
- Operator positions.

This is essential for diagnostics, highlighting and future mini-notation completion.

## 6.6 Malformed syntax representation

Malformed mini-notation must remain observable in the syntax tree.

Use Tree-sitter error nodes and recovery mechanisms appropriately.

Do not hide malformed syntax by treating every unrecognized construct as a valid generic token.

---

# 7. String and Embedded Syntax Handling

## 7.1 String preservation

The original JavaScript string literal must remain intact.

The parser must not:

- Rewrite quotes.
- Normalize string contents.
- Remove escapes.
- Change whitespace.
- Reorder tokens.
- Modify pattern expressions.

## 7.2 Escaped characters

Investigate and support escaped characters correctly.

Examples:

```javascript
s("bd \\~ sd");
```

```javascript
s("bd \\"custom\\" sd")
```

The exact examples and escape behaviour must be validated against JavaScript and Strudel syntax.

Distinguish between:

- JavaScript string escaping.
- Mini-notation escaping.
- Literal pattern characters.

## 7.3 String delimiters

Support recognized JavaScript string delimiters.

The parser must preserve the distinction between string syntax and its decoded content.

## 7.4 Template literals

Investigate how Strudel handles template literals in pattern-taking contexts.

Example:

```javascript
s(`bd sd`);
```

Also investigate interpolation:

```javascript
s(`bd ${pattern} sd`);
```

Do not assume interpolated template literals have the same semantics as ordinary static mini-notation strings.

If interpolation prevents reliable mini-notation parsing, represent the static and dynamic portions separately or conservatively preserve the template content.

Document the exact behaviour.

---

# 8. Parser Error Recovery

## 8.1 Live-coding requirements

Strudel users frequently write incomplete expressions.

The grammar must tolerate incomplete source.

Examples:

```javascript
s("[bd sd");
```

```javascript
s("<bd sd");
```

```javascript
s("bd*");
```

```javascript
s("[bd [hh");
```

The parser must not crash.

## 8.2 Recovery behaviour

The grammar must:

- Recognize valid portions of incomplete expressions.
- Expose malformed regions.
- Preserve surrounding JavaScript syntax.
- Recover from unmatched delimiters.
- Recover from invalid operators.
- Handle truncated strings where the outer parser permits recovery.
- Avoid excessive cascading errors.

## 8.3 Error isolation

Mini-notation errors must not unnecessarily corrupt the syntax tree for unrelated JavaScript expressions.

Example:

```javascript
const valid = s("bd sd");

const invalid = s("[bd sd");

note("c3 e3 g3");
```

The third expression should remain structurally recognizable.

## 8.4 Ambiguous syntax

Where syntax is ambiguous:

- Follow upstream language behaviour.
- Prefer preserving valid surrounding structure.
- Avoid inventing semantic interpretations.
- Document unresolved ambiguities.

---

# 9. Highlighting Queries

## 9.1 Objective

Implement dedicated Tree-sitter highlighting queries for mini-notation.

The query implementation must distinguish meaningful syntax elements.

## 9.2 Highlight categories

Where supported by the syntax tree, provide highlighting for:

- Sound tokens.
- Note tokens.
- Rest tokens.
- Group delimiters.
- Alternation delimiters.
- Repetition operators.
- Subdivision operators.
- Euclidean parameters.
- Probability operators.
- Timing operators.
- Numeric parameters.
- Invalid or malformed syntax.

## 9.3 Query quality

Queries must:

- Avoid unnecessary complexity.
- Avoid conflicting captures.
- Follow existing repository conventions.
- Work with supported Tree-sitter query consumers.
- Be covered by query tests.

Do not hardcode editor-specific colour definitions into the grammar.

The grammar provides semantic captures; the editor chooses colours.

---

# 10. Injection and Embedded Language Strategy

Investigate the most appropriate Tree-sitter mechanism for exposing mini-notation inside recognized JavaScript string contexts.

The implementation must consider:

- Direct grammar integration.
- Tree-sitter language injections.
- Dedicated mini-notation syntax nodes.
- Query-based injection.
- Parser limitations regarding embedded language parsing.

Do not assume that a query can independently parse the interior of a JavaScript string.

A query can identify nodes and capture regions, but actual nested parsing requires a supported parser integration strategy.

**Preferred architecture:** expose mini-notation syntax through the main Strudel parser itself, ensuring that the mini-notation tree is available even when no editor injection mechanism is configured.

Injection queries may supplement this architecture for editor integrations, but must not be the only way mini-notation is parsed.

---

# 11. Testing Strategy

Testing is mandatory and must be implemented alongside grammar development.

## 11.1 Corpus tests

Create dedicated test corpora.

Suggested organization:

```text
test/corpus/
├── mini_notation/
│   ├── basic_sequences.txt
│   ├── rests.txt
│   ├── groups.txt
│   ├── alternation.txt
│   ├── repetition.txt
│   ├── subdivision.txt
│   ├── euclidean.txt
│   ├── nested_expressions.txt
│   ├── randomization.txt
│   ├── probability.txt
│   ├── timing.txt
│   ├── escaping.txt
│   ├── malformed.txt
│   └── mixed_strudel.txt
│
└── javascript/
    ├── ordinary_strings.txt
    ├── function_calls.txt
    ├── template_literals.txt
    └── mixed_expressions.txt
```

Follow the existing Tree-sitter corpus conventions.

## 11.2 Positive tests

Every supported construct must have tests for:

- Basic syntax.
- Valid variations.
- Nested usage.
- Combination with other constructs.
- Different string contexts where relevant.

## 11.3 Negative tests

Test:

- Invalid delimiters.
- Invalid operators.
- Missing operands.
- Invalid parameter structures.
- Unmatched brackets.
- Malformed alternation.
- Incomplete repetition.
- Invalid nested syntax.

## 11.4 Regression tests

Every discovered grammar bug must receive a permanent regression test.

## 11.5 Integration tests

Test mini-notation embedded in:

- Direct function calls.
- Nested function calls.
- Arrays.
- Objects.
- Method chains.
- Variable declarations.
- Supported template literals.
- Multiline Strudel expressions.

## 11.6 Ordinary JavaScript protection

Explicitly verify that arbitrary JavaScript strings are not incorrectly classified as mini-notation.

Examples:

```javascript
const message = "hello world";

console.log("bd sd");

const url = "https://example.com";

const expression = "a [b c] d";
```

These must remain ordinary JavaScript string expressions unless their syntactic context is explicitly recognized as mini-notation.

## 11.7 Test completeness

Maintain a traceability matrix mapping every syntax construct in the compatibility inventory to its test cases.

No supported syntax feature may be considered complete without corresponding positive and negative tests.

---

# 12. Performance Requirements

Performance is a first-class requirement.

## 12.1 Benchmark workloads

Benchmark:

- Small patterns.
- Large patterns.
- Deeply nested patterns.
- Long sequences.
- Large numbers of operators.
- Complex combinations.
- Malformed patterns.
- Large Strudel documents containing many patterns.
- Repeated incremental edits.

## 12.2 Metrics

Track:

- P50 latency.
- P95 latency.
- P99 latency.
- Mean latency.
- Maximum latency.
- Memory usage.
- Parser throughput.

Do not rely exclusively on average execution time.

## 12.3 Incremental parsing

The grammar must support Tree-sitter incremental parsing.

Test incremental updates involving:

- Editing a single pattern token.
- Inserting delimiters.
- Removing delimiters.
- Modifying operators.
- Editing nested groups.
- Changing JavaScript surrounding a pattern.

## 12.4 Complexity

Avoid grammar rules that cause pathological parsing behaviour.

Investigate:

- Ambiguity.
- Excessive conflicts.
- Unnecessary precedence rules.
- Excessive grammar repetition.
- Deep recursion.
- Large parser-state growth.

Grammar conflicts must be explicit and justified.

---

# 13. Downstream Language Tooling Contract

The syntax tree must provide a stable foundation for future language intelligence.

## 13.1 Formatter

The formatter must be able to:

- Identify mini-notation regions.
- Distinguish pattern contents from JavaScript syntax.
- Preserve pattern contents.
- Identify nested structures.
- Locate malformed expressions.
- Avoid changing musical notation.

The grammar must expose sufficient source information for these operations.

## 13.2 Diagnostics

The grammar must expose malformed structures in a way that permits future diagnostics.

Examples:

- Unclosed groups.
- Unclosed alternation.
- Incomplete repetition.
- Invalid parameter structures.
- Unexpected tokens.

Tree-sitter syntax errors are not necessarily equivalent to definitive Strudel semantic errors.

The future LSP must distinguish syntax errors from semantic validation.

## 13.3 Completion

The grammar should provide enough structural information to identify the current mini-notation context.

Potential contexts:

- Inside a sequence.
- Inside a group.
- Inside alternation.
- After an operator.
- Inside parameter lists.
- At the beginning of a pattern.

Do not implement completion logic inside the grammar.

## 13.4 Semantic analysis

The grammar must expose structural relationships without attempting to calculate musical meaning.

Semantic interpretation belongs in a separate language service.

---

# 14. Public Parser Interface

The primary output remains the Tree-sitter syntax tree.

However, the project should provide a documented and stable way for downstream consumers to identify mini-notation nodes.

The implementation must investigate whether the existing parser API already provides everything needed.

Do not introduce unnecessary wrappers.

If additional helpers are required, consider a small interface conceptually equivalent to:

```typescript
interface MiniNotationNode {
  type: string;
  startIndex: number;
  endIndex: number;
  children: MiniNotationNode[];
}
```

This is illustrative, not a requirement to duplicate Tree-sitter's native node representation.

Avoid converting the syntax tree into a second full AST unless a concrete downstream requirement justifies it.

---

# 15. Documentation

Create dedicated documentation explaining:

1. Mini-notation grammar architecture.
2. Supported syntax inventory.
3. Syntax node taxonomy.
4. Recognition strategy.
5. String and template literal handling.
6. Error recovery.
7. Highlighting queries.
8. Testing methodology.
9. Parser limitations.
10. Compatibility with upstream Strudel.

Documentation must distinguish implemented behaviour from planned behaviour.

Maintain a compatibility reference identifying the upstream Strudel version used.

---

# 16. Implementation Roadmap

Implementation must proceed incrementally.

Do not attempt to implement the entire grammar in one large change.

## Phase 0 — Upstream Research

Objectives:

- Inspect official Strudel mini-notation documentation.
- Inspect upstream parser implementation.
- Identify all supported syntax constructs.
- Document tokenization and escaping rules.
- Identify ambiguous constructs.
- Establish compatibility target.
- Inspect the existing Tree-sitter grammar.
- Determine the most appropriate integration architecture.

Deliverables:

- Complete syntax inventory.
- Upstream compatibility report.
- Initial node taxonomy.
- Grammar architecture proposal.
- Identified risks and limitations.

Acceptance criteria:

The feature inventory must be sufficiently complete to guide implementation without relying on assumptions.

## Phase 1 — Grammar Architecture

Objectives:

- Establish mini-notation grammar organization.
- Define syntax boundaries.
- Integrate grammar rules into the main parser.
- Define initial syntax node taxonomy.
- Establish recognition of supported pattern contexts.
- Verify ordinary JavaScript strings remain unaffected.

Acceptance criteria:

- Main parser successfully generates.
- Basic mini-notation syntax is represented structurally.
- Existing JavaScript functionality remains intact.
- Initial corpus tests pass.

## Phase 2 — Core Mini-Notation Syntax

Implement:

- Sequences.
- Elements.
- Rests.
- Groups.
- Nested groups.
- Alternation.
- Repetition.
- Subdivision.
- Verified Euclidean syntax.

Acceptance criteria:

- All implemented constructs have positive and negative tests.
- Nested syntax produces the expected tree.
- Source positions are correct.

## Phase 3 — Advanced Mini-Notation Syntax

Implement all remaining verified upstream constructs, including applicable:

- Probability operators.
- Randomization.
- Timing modifiers.
- Elongation.
- Additional pattern operators.
- Complex nested combinations.
- Other upstream-supported notation.

Acceptance criteria:

- Every construct in the research inventory is implemented or explicitly deferred.
- Compatibility limitations are documented.
- Regression tests cover discovered edge cases.

## Phase 4 — Embedded Language Robustness

Implement:

- Escaping.
- String boundaries.
- Template literal handling.
- Supported interpolation behaviour.
- Malformed expressions.
- Error recovery.
- Mixed JavaScript and mini-notation.

Acceptance criteria:

- No arbitrary string misclassification.
- Invalid mini-notation does not unnecessarily corrupt surrounding syntax.
- Incomplete code remains parseable.

## Phase 5 — Highlighting and Tooling Support

Implement:

- Mini-notation highlighting queries.
- Query tests.
- Stable syntax node documentation.
- Parser integration tests.
- Downstream syntax access validation.

Acceptance criteria:

- Meaningful syntax highlighting captures.
- Reliable node access.
- Complete documentation of the syntax tree contract.

## Phase 6 — Performance and Reliability

Implement:

- Dedicated benchmarks.
- Incremental parsing benchmarks.
- Fuzz testing.
- Large-document testing.
- Malformed-input testing.
- Regression monitoring.

Acceptance criteria:

- No known critical parser crashes.
- No pathological performance regressions.
- P50, P95 and P99 measurements available.
- Incremental parsing behaves correctly.

## Phase 7 — Release Readiness

Deliver:

- Complete grammar implementation.
- Generated parser artifacts.
- Complete test corpus.
- Highlighting queries.
- Compatibility documentation.
- Benchmark report.
- Known limitations.
- Versioned package release.

---

# 17. Acceptance Criteria

The implementation is complete only when:

| Category            | Requirement                                |
| ------------------- | ------------------------------------------ |
| Architecture        | Integrated mini-notation grammar subsystem |
| Recognition         | Supported pattern-taking contexts          |
| Syntax              | Complete verified syntax inventory         |
| Nesting             | Arbitrary valid nested structures          |
| Source positions    | Accurate ranges and offsets                |
| JavaScript          | Ordinary strings remain protected          |
| Escaping            | Correct string and pattern handling        |
| Templates           | Documented supported behaviour             |
| Recovery            | Handles malformed and incomplete patterns  |
| Highlighting        | Dedicated query support                    |
| Testing             | Comprehensive positive and negative corpus |
| Incremental parsing | Correct Tree-sitter edit behaviour         |
| Performance         | Percentile-based benchmarks                |
| Compatibility       | Verified against upstream Strudel          |
| Documentation       | Complete syntax and node reference         |

---

# 18. Mandatory Engineering Rules

1. Do not duplicate the JavaScript grammar.
2. Do not create a second generated Tree-sitter parser.
3. Do not treat every JavaScript string as mini-notation.
4. Do not invent unsupported mini-notation syntax.
5. Do not implement musical execution or evaluation.
6. Do not confuse syntax validation with semantic validation.
7. Do not modify source content during parsing.
8. Do not use regex as a replacement for structural grammar rules.
9. Do not hide malformed syntax.
10. Do not introduce unnecessary dependencies.
11. Do not create unnecessary abstraction layers.
12. Preserve existing parser functionality.
13. Test every implemented syntax construct.
14. Maintain permanent regression tests.
15. Track P50, P95 and P99 parser performance.
16. Investigate grammar conflicts rather than suppressing them blindly.
17. Document assumptions and limitations.
18. Do not declare a feature complete without meeting its acceptance criteria.
19. Do not make unrelated repository changes.
20. Follow the repository's existing engineering and permission policies.

---

# 19. Final Architectural Decision

Mini-notation is a first-class syntactic subsystem of `tree-sitter-strudel`.

It must have its own clearly organized grammar rules, syntax node taxonomy, test corpus and highlighting queries.

It must remain integrated into the main Strudel Tree-sitter parser.

The main parser is responsible for recognizing JavaScript and identifying supported mini-notation contexts. The mini-notation grammar is responsible for parsing the internal structure of those patterns.

The parser must expose enough structural information to support future formatting, diagnostics, completion and semantic analysis.

Semantic interpretation and musical execution remain outside the parser's responsibilities.

**The objective is to make mini-notation a structurally understood part of the Strudel language rather than an opaque string embedded inside JavaScript.**

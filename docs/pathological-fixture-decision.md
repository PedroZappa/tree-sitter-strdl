# Decision: pathological fixture remains a stress artifact, not a latency budget

**Date:** 2026-12-29
**Status:** Recorded engineering decision (no grammar, budget or gate change)
**Owner:** parser maintenance

## Context

`benchmarks/fixtures/generated/pathological.strdl` is a deterministically
generated 7,447-byte file containing 300 malformed blocks. Its contract in
`benchmarks/fixtures/manifest.json` is `expected_clean: false`: `tree-sitter
parse --quiet` exits nonzero and produces `ERROR` nodes under CLI 0.27.3, while
`make check-benchmark-fixtures` verifies byte size, SHA-256 and exact
regeneration from the manifest parameters.

In the 2026-12-28 baseline (`benchmarks/results/baseline.json` at commit
`e335d03`, Node v26.15.1, runtime 0.25.1, linux x64 / i9-12900KF), fresh parse
P50/P95/P99 for `pathological` were 35.682/35.997/36.045 ms, versus
0.406/0.422/0.427 ms for `representative-main` and 13.112/13.189/13.242 ms for
`synthetic-large`. The observed-envelope budgets in
`benchmarks/results/budgets.json` record 37 above-envelope warnings out of 329
comparable metrics; `make performance-report` treats them as informational,
non-gating hardware-variance candidates.

## Decision

1. Keep `pathological.strdl` in the committed fixture set and in the benchmark
   baseline as a bounded error-recovery stress artifact.
2. Do not derive an editor-facing latency budget or CI failure threshold from
   its parse time. Malformed, 300-block input is not representative of live
   coding, and a latency gate on it would measure host variance rather than a
   parser regression.
3. Keep `expected_clean: false` and the `ERROR`-node outcome as the fixture's
   pass/fail contract, enforced by `make check-benchmark-fixtures` and
   `make check-benchmark-baseline`.
4. Keep above-envelope warnings informational. Investigate only when clean
   fixtures or incremental equivalence regress; a change confined to the
   pathological workload calls for investigation, not an automatic gate.

## Alternatives considered

- **Remove the fixture.** Rejected: it is the only deterministic malformed
  stress input that verifies bounded error recovery and regeneration.
- **Set a dedicated pathological latency gate.** Rejected: the observed 35.997
  ms P95 is an order of magnitude above clean workloads and varies with host
  load; gating on it would create flaky CI without an evidence-backed budget.
- **Optimize the grammar specifically for this fixture.** Rejected: no evidence
  that its error-recovery cost affects clean-input parsing or downstream
  consumers. Revisit if real editor traces show malformed-input stalls.

## Evidence and revisit trigger

- `benchmarks/fixtures/manifest.json`, `docs/benchmarking.md`,
  `benchmarks/results/baseline.json`, `benchmarks/results/budgets.json`.
- Negative controls recorded in `docs/benchmarking.md`: changing the block
  count to 299 or flipping `expected_clean` to `true` both fail with exit 1.
- Revisit when a grammar or Tree-sitter runtime upgrade changes clean-fixture
  latency, error-recovery behavior, or incremental equivalence results, or when
  operator-supplied editor traces justify a measured budget.

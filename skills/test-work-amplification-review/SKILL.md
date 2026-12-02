---
name: test-work-amplification-review
description: Finds tests that exercise more production data, operations, or entrypoints than their assertions require.
license: MIT
---

# Test Work Amplification Review

Standalone, read-only review of the workload a test asks production to perform.

## INVARIANT

> **A test should pay only for the behavior it proves.**

## HUNT

Trace the input size, repetitions and entrypoints chosen by the test or its helpers. For example, a test may submit every record in a sample catalog to exercise rejection of one invalid record. Inspect what those extra records contribute to the assertion.

## PROVE

Show the asserted behavior, where the test multiplies the work, and a smaller real workload that reaches the required boundary and would detect the same failure. Count operations or trace their input size when timings are unavailable. If scale, batching, or mixed inputs trigger the behavior, preserve the conditions that expose it.

## DO NOT REPORT

Keep workloads required for integration, scale or isolation. Attribute repeated construction across test lifetimes to `repeated-test-setup-review`. An unrelated effect forced by the only production API belongs to `test-isolation-boundary-review`. Excess work inside a single necessary production call belongs to `code-performance-optimization-audit` even when a test first exposes it.

## PREFER

Reduce the data, repetitions or scope at the test caller that selects them. Use an existing narrower entrypoint only when it preserves the required integration path and assertion. Verify the behavior after the change. Measure before and after for a quantified speedup or performance budget.

## OUTPUT

Return `# Test Work Amplification Review` with inspected tests, asserted behavior, avoidable work path, evidence, smallest correction, and functional verification. Separate observed timings from inferred cost shape.

Report `FINDING` for proved excess work selected by the test. A scoped `CLEAN` requires tracing the selected assertions and their setup and production paths. Use `LEAVE ALONE` for work required by the real test contract and `INSUFFICIENT EVIDENCE` when cost attribution or behavioral purpose remains unknown.

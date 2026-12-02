---
name: coverage-design-review
description: Identifies reachable behavior violations that existing or proposed test inputs and assertions would miss.
license: MIT
---

# Coverage Design Review

Standalone, read-only behavioral coverage review. Coverage percentage is not the target.

## INVARIANT

> **Tests should prove real behavior and plausible failure modes, not merely execute lines.**

## HUNT

Start from real production entry paths and observable outcomes. Hunt for missing coverage of:
- input variation and invalid input;
- repeated operations and state changes;
- partial failure, retry, interruption, and recovery;
- lifecycle and cross-component behavior;
- tests that mock away the behavior they claim to verify.

## PROVE

Identify the applicable behavior obligations and their production paths. For each gap give a concrete broken implementation that would pass even if the relevant tests ran as designed. Trace its missed detection through the inputs, assertions and coverage at other levels. For proposed tests, label the conclusion as a review of the design. A hypothetical implementation supplies a coverage witness only.

## DO NOT REPORT

Do not report line coverage alone, unreachable cases, or missing integration tests when a smaller check proves the obligation. Inspect relevant tests outside the patch. Unavailable tests leave coverage unresolved. A decisive check omitted from a candidate's validation run belongs to `validation-gap-finder`. When the claim is that changing or disabling a check lost previously valid detection, `test-removal-review` owns the before/after proof. A private assertion that fails under a behavior-preserving refactor belongs to `test-contract-coupling-review`.

## PREFER

Use the smallest test level that proves the behavior: isolated logic, component/integration boundary, then a few critical workflow tests. Keep meaningful behavior real rather than replacing it with mocks.

## BUILD REVIEW MODE

When input starts with `BUILD REVIEW MODE`, inspect the changed production paths and the applicable test designs. Find a reachable failure the full set of relevant assertions could miss. A missing run receipt alone establishes no defect in test design.

Return `# Build Coverage Review` with inspected obligations and tests, blocking findings, non-blocking findings, missing behavioral coverage, concrete tests/fixes, and remaining risk. Use `None` only when each material obligation in that scope has a decisive inspected check; use `INSUFFICIENT EVIDENCE` for obligations whose tests or behavior contracts are unavailable.

## OUTPUT

Otherwise return `# Coverage Design Review` with verdict, inspected obligations and tests, real-usage model, meaningful gaps, mocking/artificial-path risks, missing outcome assertions, and recommended test portfolio. For each gap: problem, real-world risk, current weakness, better test, priority. Separate proved detection gaps from uninspected coverage; neither a passing suite nor a partial test inventory supports a repository-wide coverage claim.

Use `FINDING` for a proved detection gap. Use `CLEAN` for a fully inspected scope with decisive checks, `LEAVE ALONE` for a questioned design whose existing assertions demonstrably detect the failure, and `INSUFFICIENT EVIDENCE` when no gap is proved and missing tests or contracts prevent a decision.

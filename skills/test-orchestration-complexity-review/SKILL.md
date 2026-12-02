---
name: test-orchestration-complexity-review
description: Finds tests forced to coordinate a production workflow because callers must sequence its collaborators themselves.
license: MIT
---

# Test Orchestration Complexity Review

Standalone, read-only test-complexity-as-architecture-feedback review.

## INVARIANT

> **When production owns a workflow, a caller exercising it should be able to delegate the internal steps.**

## HUNT

Trace tests that act as the workflow coordinator. Look for an application caller and its test both wiring the same callbacks, passing intermediate state between collaborators, or choosing the next internal step in a required transition.

## PROVE

Identify the promised operation and the coordination duty its caller inherits. Trace who owns that duty under the contract, which production interface forces the caller to participate, and what can go wrong or must be kept in sync as a result. Show where the protocol belongs and which behavioral assertion would survive moving it there.

## DO NOT REPORT

Keep multi-step workflows whose users must explicitly choose the steps, and tests deliberately exercising their intermediate states. An unrelated external effect required to test a local decision belongs to `test-isolation-boundary-review`. An assertion that freezes private call order while the production caller already delegates the workflow belongs to `test-contract-coupling-review`.

## PREFER

Move only the proved coordination duty to its existing production owner. Hiding the sequence in a test helper leaves the caller responsible for it.

## OUTPUT

Return `# Test Orchestration Complexity Review` with the inspected scenario, orchestration map, proved unnecessary responsibility, consequence, target boundary, and equivalent simpler test. Separate leads from `FINDING`. A bounded `CLEAN`/`LEAVE ALONE` needs the scenario's coordination duties traced and justified; use `INSUFFICIENT EVIDENCE` when the production obligation is missing rather than prescribing a rewrite from test size.

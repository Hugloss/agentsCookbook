---
name: improvement-claim-remeasurement-review
description: Finds claimed gains whose stated basis lacks a required baseline or post-change observation, or contradicts the gain.
license: MIT
---

# Improvement Claim Remeasurement Review

Standalone, read-only post-change improvement review.

## INVARIANT

> **Behavior preservation can qualify a change, but an improvement claim requires fresh comparable evidence that the intended metric actually improved.**

## HUNT

Hunt for claims that:
- helper extraction reduced complexity without remeasurement;
- file splitting reduced debt by moving findings;
- caching improved performance without post-change timing/work evidence;
- fewer lines imply better locality or ownership;
- refactor completion is treated as debt reduction automatically.

## PROVE

Identify the promised metric, baseline and claimed gain. Trace the evidence offered for the claim. Show that its stated basis lacks a required observation, or use comparable observations to show the gain was absent, smaller than claimed, or merely redistributed. A code trace can prove removal of a duplicated traversal. A percentage latency claim needs observations of latency. If receipts are simply inaccessible, record the missing evidence.

## DO NOT REPORT

Do not report behavior-preserving refactors that make no measurable improvement claim, or a precise structural simplification proved directly by source evidence. Do not require timing runs before implementing an evident optimization; measurement is required to support the corresponding measured claim, not to authorize the code change.

If two actual measurements use confounding denominators, route that defect to `measurement-comparability-review`. If a historical result is presented as the current observation, route the substitution to `current-measurement-authority-review`. Attach the unsupported gain as a consequence in either case.

## PREFER

Separate correctness qualification, source-proved structural changes, and measured optimization/debt claims. Require comparable observations appropriate to the actual claim; reuse sufficient existing evidence and refuse to manufacture measured progress from structural movement alone.

## OUTPUT

Return `# Improvement Claim Remeasurement Review` with claimed improvement, pre/post evidence, comparability, actual result, false claim path, and verification.

Use `FINDING` for a measurable claim whose stated basis omits or contradicts the gain. Use `LEAVE ALONE` for a source-proved structural claim and `CLEAN` for claims supported across the inspected scope. Unclear claim scope or inaccessible evidence leaves `INSUFFICIENT EVIDENCE`.

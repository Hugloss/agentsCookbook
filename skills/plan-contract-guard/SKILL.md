---
name: plan-contract-guard
description: Checks whether the final handoff faithfully conveys the agreed scope, decisions, acceptance evidence and outstanding work.
license: MIT
---

# Plan Contract Guard

Standalone, read-only final handoff review.

## INVARIANT

> **The recipient must be able to recover the agreed actions, acceptance conditions and actual completion state from the handoff and its references.**

## HUNT

Compare the stated scope, owners and ordered work with the agreed decisions. Check whether references convey the applicable validation and recovery criteria, completed work and open questions. Look for assumptions reported as decisions, partial checks reported as completion, and scratch material leaked into the deliverable.

## PROVE

Compare the deliverable with the user's requirements, the decisions actually established and, for completed work, the supplied evidence. Identify what the recipient would do or believe because the handoff omits, contradicts or overstates one of them. A handoff that declares recovery verified while the required check is recorded as skipped misstates completion. One that accurately identifies that pending check conveys the state correctly and must leave readiness open.

## DO NOT REPORT

An accessible, accurate reference can convey a decision. When a missing implementation action, broken sequence or unrun check prevents acceptance, record its consequence for the handoff and credit the underlying issue once. A distinct handoff finding requires a defect in what was communicated. Missing governing material leaves the reconciliation unresolved.

## PREFER

Make decisions explicit, keep scope tight, and turn vague quality claims into observable completion criteria.

## BUILD REVIEW MODE

When input starts with `BUILD REVIEW MODE`, compare the completed implementation evidence against the user request and claimed end state. Check scope completion, validation, recovery where relevant, unresolved ambiguity, and whether the handoff can truthfully claim completion.

Return `# Build Contract Review` with verdict, inspected obligations, blocking findings, non-blocking findings, missing validation/evidence, concrete fixes, and remaining risk. Use `None` only when each material obligation in the declared boundary is accounted for by inspected evidence. Missing required evidence is `INSUFFICIENT EVIDENCE`, not complete.

## OUTPUT

Otherwise return `# Plan Contract Report` with verdict, inspected obligations, required-contract check, scope/intent check, decision completeness, validation/recovery check, leakage check, and concrete fixes. Apply the same obligation accounting as build review. Preserve proved contract failures even if other obligations remain unresolved; a complete plan is not an executed implementation.

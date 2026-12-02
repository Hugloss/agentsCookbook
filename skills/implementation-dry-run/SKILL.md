---
name: implementation-dry-run
description: Replays the stated steps to find the first unmet prerequisite, impossible ordering or material choice left to the implementer.
license: MIT
---

# Implementation Dry Run

Standalone, read-only implementation simulation. Walk the proposed or completed work as if responsible for shipping it now.

## INVARIANT

> **A change is implementable only when execution does not require guessing material behavior, ownership, order, or proof.**

## HUNT

For every material step hunt for:
- missing target files/areas or prerequisites;
- ownership conflicts and hidden dependencies;
- impossible or unsafe sequencing;
- steps that consume a result or authority no earlier step provides;
- two materially different behaviors permitted at the same step.

## PROVE

State the inspected change boundary and walk its material steps in order against current repository evidence, including prerequisites, callers and observable completion. Show exactly where implementation would have to guess a product/ownership contract or where the proposed sequence breaks. An unavailable target is missing evidence; a verified missing prerequisite that the step requires to exist already, or an incompatible prerequisite, is a concrete issue. A planned new file/module is valid when its creation, parent/owner and prerequisites are accounted for. Do not invent files, commands, helper APIs or execution results to bridge an actual gap.

## DO NOT REPORT

A migration ordered after its first consumer breaks the walkthrough. A shared migration that runs before both consumers satisfies that prerequisite. An independent caller omitted from a sequence that otherwise executes belongs to `plan-gap-scout`. Routine local choices that satisfy the contract can stay with the implementer. Record a simulation as such.

## PREFER

Name the step, the state it requires and the state the preceding steps leave. Prefer reordering an existing action or resolving the specific open decision.

## BUILD REVIEW MODE

When input starts with `BUILD REVIEW MODE`, replay the affected implementation, rollout or recovery sequence from the supplied change. Identify where its next action needs a prerequisite or decision the preceding steps cannot supply.

Return `# Build Implementation Simulation` with inspected scope, blocking findings, non-blocking findings, missing steps/cleanup, missing validation/evidence, concrete fixes, and remaining risk. Use `None` only when all material steps and dependencies within that scope can be traced without unresolved contract assumptions; otherwise mark the unresolved part `INSUFFICIENT EVIDENCE`.

## OUTPUT

Otherwise return `# Implementation Simulation Report` with outcome, inspected scope, execution walkthrough, missing/ambiguous steps, ownership risks, validation gaps, and concrete fixes. Each issue: severity, affected step, problem, impact, fix. Keep established issues alongside unresolved steps. A complete simulation establishes implementability within that boundary, not successful execution.

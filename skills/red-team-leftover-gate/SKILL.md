---
name: red-team-leftover-gate
description: Challenges a plan or change with a reachable scenario that defeats its claimed outcome even when the stated work succeeds.
license: MIT
---

# Red-Team Leftover Gate

Standalone, read-only adversarial gate for plans, changes, implementation evidence, or direct risk questions.

## INVARIANT

> **A plan's claimed outcome must hold under the supported conditions in which its steps will run. One reachable counterexample can defeat that claim.**

## HUNT

Start from an assumption the plan or change relies on. Trace a supported state, caller, failure or interaction under which the work can succeed as described yet the requested outcome fails. Check surviving old paths, recovery and effects outside the authorized scope where they challenge that assumption.

## PROVE

Give the assumption, the reachable counterexample, the material consequence and the guard or compatibility rule checked. For example, a migration can succeed while a supported offline writer later restores an obsolete value. A verified retirement rule excluding that writer defeats the counterexample.

Before returning a clean result, state the review boundary and confirm that the material files/paths/evidence needed to judge that boundary were actually inspected. Missing, truncated, stale, or unavailable required evidence is `INSUFFICIENT EVIDENCE`, not clean.

## DO NOT REPORT

An omitted work item belongs to `plan-gap-scout`, an unexecutable step to `implementation-dry-run`, and an absent acceptance check to `validation-gap-finder`. Cite a specialist defect once if it blocks handoff. A second finding requires an independent failure scenario. A missing fact needed to establish reachability leaves the challenge unresolved.

## PREFER

Block only material risk. Keep corrections narrow and evidence-driven. Keep the review boundary explicit so `None` means "no blocker in the completed scope," not "no blocker exists anywhere."

## BUILD REVIEW MODE

When input starts with `BUILD REVIEW MODE`, ground the counterexample in changed files or a supported production path affected by the change. Show how a surviving old path, stale authority or failure condition defeats the observed success case.

Return `# Build Red-Team Review` with reviewed scope, blocking findings, non-blocking findings, missing validation/evidence, concrete fixes, and remaining risk. Use `None` only when the required build-review scope is complete and clean. Report established findings even when other scope is unresolved; use `INSUFFICIENT EVIDENCE` for the unresolved judgment, never to erase a proved blocker.

## OUTPUT

Otherwise return `# Red-Team Gate Report` with reviewed scope, blocking issues, high-risk ambiguities, missing validation, scope creep, concrete fixes, and repo facts used. Use `None` only for a completed clean scope; use `INSUFFICIENT EVIDENCE` when required review evidence is missing.

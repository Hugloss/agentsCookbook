---
name: hidden-side-effect-review
description: Finds external actions concealed by an API or workflow contract, including commands that imply a narrower effect.
license: MIT
---

# Hidden Side Effect Review

Standalone, read-only effect-visibility review.

## INVARIANT

> **A caller should be able to tell when an operation can change the world.**

## HUNT

Hunt for writes, network calls, subprocesses, scheduling, event emission, navigation, cache/global mutation, retries, or refresh hidden inside reads, constructors, normalization, getters, parsing, conversion, or generic helpers.

## PROVE

Trace a real production call path and show why the caller cannot reasonably see or order the side effect from the boundary. Explain the concrete sequencing, failure, or ownership risk.

For a tool workflow, compare the actions promised at its entrypoint with the actual invocation and effect. For example, a local preview command that also publishes a result can repeat publication whenever a caller refreshes the preview. Check the documented modes and options. A caller selecting an explicit publish mode is a safe control.

## DO NOT REPORT

Do not report an effect merely because it is encapsulated. The issue is misleading semantics, hidden ordering, or unclear ownership.

If the invocation is expected but the launcher overrides a decision already made by the tool, `native-tool-authority-review` owns that duplicate decision.

## PREFER

Make the effect explicit at the existing semantic owner. Split pure decision from effect only at a natural boundary. Do not create an effect-manager abstraction.

## OUTPUT

Return `# Hidden Side Effect Review` with the inspected API and caller obligations, reachable hidden effect, owner, concrete consequence, smallest explicit boundary and focused verification.

Use `FINDING` when a proved effect violates the boundary's apparent contract; `CLEAN` only after tracing material effect paths in the declared API scope and confirming their visibility to callers; `LEAVE ALONE` for effects the contract makes clear to callers; or `INSUFFICIENT EVIDENCE` for unresolved callees, hooks or effect ownership. Naming alone cannot prove purity or a hidden effect.

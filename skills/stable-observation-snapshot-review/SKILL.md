---
name: stable-observation-snapshot-review
description: Finds required component reads that combine incompatible source revisions in a result promised as one snapshot.
license: MIT
---

# Stable Observation Snapshot Review

Standalone, read-only observation-consistency review.

## INVARIANT

> **One logical observation must describe one coherent source state, not a mixture of facts read from different revisions or generations.**

## HUNT

Hunt for:
- metadata read before content with no revision revalidation;
- several repository queries in one decision using different generations;
- bytes and locator/range information observed from moving files independently;
- related evidence packets assembled across unsynchronized refreshes;
- caches reused inside an otherwise snapshot-bound decision without generation binding;
- concurrent initialization/publication exposing mixed schema or state.

## PROVE

Establish the caller's single-revision guarantee and why the observation needs each component. Trace an interleaving that yields a combination no allowed revision contained. For example, a manifest and separately stored payload may each be necessary, yet the payload read after publication can belong to a newer manifest. Check the actual transaction, snapshot or revision guards before reporting.

## DO NOT REPORT

Do not report explicitly streaming/eventual-consistency APIs that declare per-item revisions and never claim a coherent snapshot.

If reusing an already sufficient first artifact eliminates both the second read and the mismatch, `single-observation-review` owns that reread. If necessary components still span revisions after eliminating redundant work, trace their remaining consistency defect here.

## PREFER

Bind observations to one generation/revision, use stable read primitives, revalidate moving inputs, and carry snapshot identity through derived projections.

## OUTPUT

Return `# Stable Observation Snapshot Review` with logical observation, component reads, revision/generation mismatch, impossible combined result, correction, and verification.

Use `FINDING` for a reachable incoherent observation. Bound `CLEAN` to the inspected logical reads, mutation sources, and snapshot guards. Use `LEAVE ALONE` when a proved snapshot guard or declared per-item contract explains the suspected case. Unknown consistency guarantees or untraced concurrent writers are `INSUFFICIENT EVIDENCE` when they prevent a verdict.

---
name: adversarial-repair-campaign
description: Repairs a reproduced defect at its owner and probes the changed candidate for failures introduced or exposed by the repair.
license: MIT
---

# Adversarial Repair Campaign

Use this skill to investigate and repair interacting defects on one mutable candidate. This can be a working tree, branch, patch series, release candidate or generated artifact.

## INVARIANT

> **Each reproduced in-scope defect goes to its semantic owner. The next probe must exercise the candidate that includes the repair.**

## HUNT

Inspect the reproduction, the owning code and the callers or interfaces that share its assumptions. After a fix, look for a materially different interaction. For example, an export now preserves a field in a new file. Does reopening and updating an existing file preserve the same field? Check composition, retries, partial effects, retained state, identity or alternate supported surfaces where the change makes them relevant.

## PROVE

1. Establish the authoritative base, current candidate identity, intended behavior, minimum campaign surface and directly affected interfaces. Extend the surface when evidence identifies another affected path.
2. Before repairing, reproduce an in-scope contract violation on that candidate. Show the observed consequence, identify the true owner and check the strongest safe explanation. Keep unconfirmed leads separate. If the owner is upstream, preserve the reproduction there and re-establish the dependent candidate after repair.
3. Make the smallest authorized correction. Reuse or add a focused regression and record the result. Bind subsequent observations to the changed bytes or artifact, including relevant uncommitted changes. Earlier results carry forward only where their applicability can be established.
4. Exercise a different case against the repaired candidate, including the interaction with earlier repairs when relevant. Feed newly reproduced defects back into the same campaign. Preserve unrelated defects separately. Run broad checks early when they supply evidence needed to continue.

## DO NOT REPORT

A passing regression confirms the repaired case. It supplies no evidence for an unexercised interaction. A suspected failure without a reproduction stays open. Several commits can belong to one campaign. A coherent repair can close the only reproduced defect.

## PREFER

Correct the decision at its owner. Keep routine checks focused during repair and preserve the identities, probe scope and results needed for a later closure decision. `dogfood-saturation-loop` owns deciding whether that evidence and required final validation qualify the shipping candidate.

## OUTPUT

Return `# Adversarial Repair Campaign` with authoritative base, campaign surface, current candidate identity, reproduced defects and their repair owners, focused regressions/results, follow-up probes and their results, remaining leads or upstream blockers, and the next action. If offering a pass as closure evidence, identify the probes declared before that pass and account for each result or omission. Identify any broad qualification still pending.

End with exactly one:

- `ATTACK_AGAIN` — a current candidate exists and further in-scope adversarial work remains.
- `READY_FOR_SATURATION` — the latest candidate has been challenged beyond its regressions across the identified interactions and every qualifying defect or material lead in that scope has been resolved. The evidence is ready for a closure decision.
- `BLOCKED_INCOMPLETE` — required authority, reproduction, candidate identity, upstream repair or probe evidence is unavailable.

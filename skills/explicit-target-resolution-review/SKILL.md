---
name: explicit-target-resolution-review
description: Finds a uniquely resolved path or symbol displaced in target selection by weaker inferred candidates.
license: MIT
---

# Explicit Target Resolution Review

Standalone, read-only target-selection review.

## INVARIANT

> **A uniquely resolved explicit target must survive selection when weaker candidates are added.**

## HUNT

Hunt for:
- literal paths or qualified symbols replaced by structural/import/retrieval candidates;
- module-qualified names compared only to bare symbol names;
- explicit edit targets lost when dependencies or related symbols appear nearby;
- request wording order changing which explicit target survives.

## PROVE

Show the requested target, the repository evidence that uniquely resolves it, the weaker candidate admitted and the resulting loss or replacement of the target at selection. Verify genuine duplicate or multi-target ambiguity remains explicit.

## DO NOT REPORT

If selection preserves the right target and a later layer promotes it to repository owner merely because it was requested, `authority-escalation-review` owns that promotion.

## PREFER

Resolve strong explicit identifiers first, preserve them as target evidence, keep dependencies/related evidence separate, and require independent proof for ownership authority.

## OUTPUT

Return `# Explicit Target Resolution Review` with explicit target, resolution evidence, displacement path, authority distinction, correction, and verification.

Use `FINDING` for proved displacement of a uniquely resolved target. Bound `CLEAN` to inspected target forms and resolution paths, and use `LEAVE ALONE` for correctly preserved genuine ambiguity. If the reviewer cannot establish target identity, request intent, or the resolution path, return `INSUFFICIENT EVIDENCE`.

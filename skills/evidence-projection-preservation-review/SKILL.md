---
name: evidence-projection-preservation-review
description: Finds projections that silently erase, replace, or hide admitted evidence instead of preserving it or accounting for its exclusion.
license: MIT
---

# Evidence Projection Preservation Review

Standalone, read-only evidence-flow review.

## INVARIANT

> **Every admitted source fact must survive a projection or have an explicit, inspectable exclusion reason.**

## HUNT

Hunt across model, API, compact, CLI, MCP, report, and UI projections for:
- map/filter stages that drop source rows silently;
- candidates or changed paths disappearing because they are non-actionable;
- missing, excluded, malformed, denied, stale, or unresolved evidence omitted from output;
- one evidence class replacing another instead of coexisting;
- compact views that become de facto authority despite losing material facts.

## PROVE

Trace one already admitted fact from its producer through the projection that must carry it or account for it. Show the exact stage where it disappears, is overwritten, or loses its status/provenance, and demonstrate a downstream consumer that can no longer distinguish absence from exclusion. One projection path suffices. If the operation never accounted for an expected input and still declared completion, `completeness-accounting-review` owns that earlier error.

## DO NOT REPORT

Do not report a deliberately lossy presentation that clearly declares its scope and is never used as complete or authoritative evidence. Respect the destination visibility policy: exclusion accounting may itself need redaction or aggregation. Do not expose protected values or their existence merely to prove preservation; `evidence-visibility-enforcement-review` owns that boundary.

## PREFER

Preserve canonical evidence and project views from it. Carry explicit omission, truncation, exclusion, or unresolved state instead of encoding those states as absence.

## OUTPUT

Return `# Evidence Projection Preservation Review` with findings: source fact, projection path, loss point, downstream ambiguity, explicit accounting required, minimal correction, verification.

Use `FINDING` for proved unaccounted evidence loss or `LEAVE ALONE` for an explicitly scoped, authorized lossy view. A `CLEAN` conclusion requires tracing the named admitted evidence classes through the relevant projections. Unknown admission policy or uninspected consumers leave `INSUFFICIENT EVIDENCE` where no finding is proved.

# Ping-Ping Build Flow

This flow composes implementation ownership with nine standalone read-only reviews.

## Authority

- `ping-ping-build` alone modifies project files.
- Reviewers inspect implementation evidence and remain read-only.
- Skills define review methodology but never authorize edits.

## Sequence

1. Inspect request and affected areas.
2. Plan bounded implementation work. For requested or supplied milestones, independently acceptable outcomes or readiness dependencies, the coordinator reads [milestone-authoring](../../skills/milestone-authoring/SKILL.md). Reconcile the handoff or author milestones directly for a standalone build.
3. Implement ready work directly as the build master. Reassess dependent milestones as prerequisites change.
4. Run relevant validation.
5. Build a compact implementation-evidence packet.
6. Run all nine mandatory reviewers exactly once across the combined implementation.
7. Classify material findings as accepted, rejected, or deferred.
8. Apply accepted fixes as the build master.
9. After fixes and final polish, reassess affected evidence and complete outstanding checks at the required scope.
10. Audit actual reviewer calls. Report any milestone results by ID, separately from reviewer and release status.

## Context economics

Do not propagate whole reviewer reports through later reviews. Keep changed-file summary, validation receipt, unresolved risks, and material finding decisions in active context. Full reports may live in an optional run artifact store when a runtime can provide path-scoped writes safely.

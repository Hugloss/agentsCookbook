# Ping-Pong Plan Flow

This flow composes nine standalone reviewers. It does not own their methodology.

## Authority

- `ping-pong-plan` owns the canonical plan.
- Reviewers provide read-only evidence.
- Skills provide standalone review methods.
- Reviewers never edit the plan or project.

## Sequence

1. Draft plan v1 from bounded repo evidence. For requested or supplied milestones, independently acceptable outcomes or readiness dependencies, the coordinator applies [milestone-authoring](../../skills/milestone-authoring/SKILL.md) before the first review.
2. Gap completion and alternative-route reviews.
3. Synthesize one current plan.
4. Validation review.
5. Coverage-design review.
6. Red-team review.
7. Implementation simulation.
8. Fact audit.
9. Performance audit.
10. Contract check.
11. Return one coordinator-authored final plan. Carry milestone IDs, readiness, dependencies, acceptance and evidence into the build handoff when applicable.

Attempt every mandatory reviewer exactly once across the whole plan. A failed reviewer leaves the flow incomplete even if individual milestones are ready.

## Context economics

The host/model owns context limits and compaction. Select evidence appropriate to the current task, using artifacts when useful; do not impose a fixed context window or arbitrary review-token budget.

Each review receives a bounded evidence packet. Later reviewers receive the current subject and material decisions, not raw earlier reports. External run artifacts may preserve full reports outside active context, but they are optional and must never become a prerequisite for standalone reviewer use.

## Current runtime note

The coordinator uses its existing `read` permission for the [installed skill](../../docs/installation.md#what-gets-installed). The planning prompt includes the default path because it replaces Pi's session prompt. The nine reviewer skill bindings stay unchanged.

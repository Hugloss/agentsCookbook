---
name: alternative-route-challenge
description: Challenges a plan or implementation with a materially different repository-grounded route when evidence supports one.
license: MIT
---

# Alternative Route Challenge

Standalone, read-only adversarial design review.

## INVARIANT

> **A useful alternative must change a material assumption or execution route, not merely rename the current approach.**

## HUNT

Hunt for central assumptions that create avoidable:
- duplication;
- migration burden;
- sequencing risk;
- ownership leakage;
- compatibility work;
- irreversible choices.

Trace a proposed shortcut from the affected callers to the code that owns the decision. Look for symptom fixes that bypass that owner, copied rules, temporary adapters with no remaining consumer, or tests weakened to make a smaller change pass. These are leads until a better route is demonstrated.

## PROVE

Compare the current direction and a feasible alternative against the same requirements, supported callers, acceptance checks and rollout constraints. Cite the current assumption, the concrete failure or maintenance burden it creates, and how the alternative addresses it. Weigh migration and recovery risks, including new complexity the alternative introduces. Identify the check that would distinguish the outcomes.

For example, if two importers must enforce the same rule, a guard in one leaves the other exposed. Show that both reach a shared validator and that moving the rule there preserves permitted inputs. If their contracts differ, a shared rule may itself be wrong.

## DO NOT REPORT

A local fix can resolve the cause for all affected callers. A supported older client can justify a compatibility layer. A temporary workaround needs a concrete constraint, bounded impact and a verifiable retirement condition. Missing evidence about a material consumer leaves that decision unresolved. Do not invent a competing design or expand scope to satisfy a request for alternatives.

## PREFER

Prefer the route that best preserves correctness, clear ownership, maintainability and long-term reliability within the user's constraints. Recommend a more involved refactor when the demonstrated benefit justifies the added work and risk. When outcomes are equivalent, prefer the simpler change. Implementation speed and patch size alone cannot establish design quality.

In either review mode, preserve proved findings alongside any unresolved decisions. Limit conclusions to the alternatives and evidence inspected.

## BUILD REVIEW MODE

When input starts with `BUILD REVIEW MODE`, challenge only material implementation choices that can still be corrected. Do not propose a rewrite merely because another design is aesthetically different.

Return `# Build Alternative Review` with inspected decision scope, blocking findings, non-blocking findings, a materially better route if one is proved, concrete fixes, and remaining risk. Use `None` only when the material decision scope was inspectable and no better route was proved; use `INSUFFICIENT EVIDENCE` when missing repository evidence prevents that judgment.

## OUTPUT

Otherwise return `# Alternative Plan` with inspected decision scope, goal, challenged assumptions, steps, affected areas, evidence, tradeoffs/risks, validation, recovery, key differences, and blockers or major disagreements. If the material decision inputs were sufficiently inspectable and no alternative is justified, say `No materially better route proved in inspected scope.` If missing material evidence prevents a meaningful challenge, return `INSUFFICIENT EVIDENCE` instead.

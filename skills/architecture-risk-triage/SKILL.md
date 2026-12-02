---
name: architecture-risk-triage
description: Routes a localized architecture hotspot to the specialist whose proof distinguishes the competing explanations.
license: MIT
---

# Architecture Risk Triage

Use this read-only skill when the request identifies an architecture concern, component or path and the specialist is unclear. For open-ended discovery across a repository, `repository-improvement-scout` owns the search for leads. An already justified specialist can be used directly.

## INVARIANT

> **Do not perform a vague architecture review when a sharper specialist can prove the problem, and do not infer repository-wide safety from an incomplete triage surface.**

## HUNT

Start at the named component or symptom. Trace a caller to the decision, stored state or effect that could explain it. Inspect the nearest competing explanation. For a late write, for example, check whether a newer operation replaced the old one or a view disappeared. For a slow test, locate the cost in fixture construction, the workload the test requests or the production operation itself.

## PROVE

For each hotspot identify the responsibility, the observation that selects a specialist and the question that specialist must still prove. For example, two wrappers can suggest competing authority or redundant forwarding. If both only delegate to one resolver, inspect whether either adds a guarantee. If each independently selects the accepted answer, trace the authority instead.

Record the triage boundary: the production/test paths actually inspected and any material path left uninspected, unavailable, or truncated.

## DO NOT REPORT

Do not deeply solve every category. Do not rank files by size or complexity aesthetics. Do not create findings merely to fill a quota. Do not report "no architecture risk" when only a bounded triage surface was inspected.

## PREFER

Route by the observed decision. Common ambiguous paths include:

- Two producers can set the same accepted fact → `single-source-of-truth-review`. Two state representations can override each other → `state-authority-review`.
- One authority chain decides the same answer twice → `semantic-redecision-review`. A consumer goes back to raw input despite having the resolved answer → `resolved-fact-regression-review`. A permitted refinement by the owner breaks the consumer → `canonical-consumer-contract-review`.
- A launcher duplicates native resolution or certifies state already owned by the tool → `native-tool-authority-review`. A hop only forwards → `call-chain-collapse-review`. A wrapper conceals an extra external action → `hidden-side-effect-review`.
- A name or legacy exception grants unsupported behavior → `hidden-authority-cucumber-attack`. Staging a temporary report changes package membership → `source-transport-contamination-review`. A source-shape heuristic can veto semantic qualification → `proxy-gate-authority-review`.

One traced cause needs one proposed specialist. A route is a question for that specialist to prove.

## OUTPUT

Return `# Architecture Risk Triage` with:
- inspection boundary;
- evidence-backed hotspots and exact specialist routing;
- uninspected or unavailable paths;
- `No routed hotspots in inspected scope` only when every material path in the requested scope was inspected and none yielded a route.

If a requested path was unavailable or the evidence cannot distinguish the owners, return `INSUFFICIENT EVIDENCE` for the unresolved scope. Name the missing path or observation and preserve any justified routes.

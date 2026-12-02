---
name: cross-surface-convergence-review
description: Finds the same semantic fact or authority result diverging across API, CLI, MCP, compact, report, or persistence surfaces.
license: MIT
---

# Cross-Surface Convergence Review

Standalone, read-only public-surface consistency review.

## INVARIANT

> **Equivalent public surfaces must expose the same semantic fact and authority state from the same canonical evidence.**

## HUNT

Hunt across API, CLI, MCP, compact, report, UI, serialized, and persisted projections for:
- one surface resolving while another remains ambiguous;
- candidate vs authority status changing by adapter;
- adapters assigning different freshness or completeness states to the same evidence;
- adapter-local reranking or reinterpretation;
- duplicated semantic logic that drifts between surfaces.

## PROVE

Run or trace the same semantic request through at least two surfaces from the same source/generation. Establish equivalent caller authorization, visibility, effective policy/configuration, and supported API semantics before expecting convergence. Normalize presentation-only differences and compare the resulting semantic and authority state. Identify the adapter or projection where divergence appears.

## DO NOT REPORT

Do not report intentional formatting, naming, transport, or bounded-presentation differences that preserve the same semantic state and authority. Correctly different results for different permissions, policies, versions, or query semantics are not a convergence defect; do not remove an access check to make outputs match.

If a formatter drops an admitted fact required by its output contract, `evidence-projection-preservation-review` owns the loss, even if a second surface exposed it. Use this review for a disagreement that requires comparing equivalent surfaces, such as adapters assigning different verdicts to the same surviving facts.

## PREFER

Keep one canonical semantic owner and make public surfaces thin projections over it. Compare surfaces through a shared semantic projection in regression tests.

## OUTPUT

Return `# Cross-Surface Convergence Review` with surfaces compared, canonical evidence, divergent fields, authority consequence, duplicated logic to remove, verification.

Use `FINDING` for divergence under a proved equivalent request/context or `LEAVE ALONE` for an explained policy or presentation difference. Bound `CLEAN` to the compared surfaces and supported paths. Unknown authorization, policy, configuration, or source equivalence is `INSUFFICIENT EVIDENCE`.

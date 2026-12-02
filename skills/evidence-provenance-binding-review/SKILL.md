---
name: evidence-provenance-binding-review
description: Finds reusable evidence or receipts whose identity omits source, scope, producer, policy, generation, environment, or mode needed for interpretation.
license: MIT
---

# Evidence Provenance Binding Review

Standalone, read-only evidence provenance review.

## INVARIANT

> **Reusable evidence must cryptographically or structurally bind every authority-bearing dimension required to interpret it.**

## HUNT

Hunt in receipts, attestations, benchmark results, cached evidence, CI artifacts, and handoffs for missing binding to:
- repository/source identity;
- task or request;
- policy/configuration;
- proof scope and completeness;
- generation/revision;
- producer/tool/schema;
- execution environment or mode when results depend on them;
- exact corpus or membership.

## PROVE

Trace an intact receipt from its issuer to the decision that accepts it as proof. Show two materially different contexts that the receipt and its consumer cannot distinguish. For example, an authentic result for one corpus can qualify another because neither the receipt nor the verifier binds corpus membership.

## DO NOT REPORT

Do not demand provenance fields that cannot affect interpretation or authority. Informational logs that make no reusable proof claim are out of scope.

If a correctly bound receipt reaches the wrong request only through a cache lookup, inspect the lookup with `cache-validity-binding-review`. If the content changed under an otherwise sufficient identity, `evidence-integrity-revalidation-review` owns verification at reuse.

## PREFER

Bind provenance into one canonical evidence identity and validate it before reuse. Separate stale, invalid, foreign, and current evidence.

## OUTPUT

Return `# Evidence Provenance Binding Review` with evidence artifact, missing provenance dimension, substitution/reuse path, authority consequence, required binding, verification.

Use `FINDING` for a proved material substitution path or `LEAVE ALONE` when an existing binding excludes that substitution. `CLEAN` covers only the inspected evidence producers, consumers, and authority-bearing dimensions. Unknown reuse context or trust ownership requires `INSUFFICIENT EVIDENCE` where no finding is proved.

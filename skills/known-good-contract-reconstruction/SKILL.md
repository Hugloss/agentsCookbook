---
name: known-good-contract-reconstruction
description: Uses a verified historical revision to recover required behavior and design a focused regression fix.
license: MIT
---

# Known-Good Contract Reconstruction

Use when a historical commit, tag, release, or fixture appears to behave correctly but the current implementation regresses, becomes brittle, or depends on incidental external-library return shapes. This is an evidence-led repair skill, not a blanket rollback instruction.

## INVARIANT

> **Preserve justified observable behavior, not accidental historical structure. Treat a known-good revision as evidence to investigate, not unquestionable authority over today's contract. Normalize supported representation differences at their rightful boundary; never conceal semantic differences or unknown evidence.**

## HUNT

- Regressions where a previously passing path breaks after dependency upgrades, parser/schema revisions, return-type refinements, runtime differences, or refactoring.
- Fixes that restore old branches, private types, implicit defaults, exception strings, or fallback heuristics solely because the old commit used them.
- Callers independently interpreting a third-party result instead of consuming one explicit boundary contract.
- Tests that compare to historical snapshots or concrete types but fail to protect semantic behavior.
- A compatibility wrapper that silently turns malformed, ambiguous, or unsupported values into success/empty/false.

## PROVE

1. **Pin the evidence.** Record repository, exact historical revision, current revision, affected entrypoints, dependencies, and relevant versions/environment. If the SHA cannot be verified, say so. Avoid claiming a baseline is working solely because it was labeled stable.
2. **Reproduce and compare.** Run the same meaningful input through both revisions when feasible; capture observed results and failures. If execution is unavailable, distinguish static inference from reproduction. Identify the first relevant semantic or interface divergence, not merely the first changed line.
3. **Reconstruct intent.** Start with the user's current requirements and settled decisions. Check supported callers, saved data, public interfaces and relevant tests. Classify each historical property as guaranteed, accidental, obsolete or unresolved. A working old revision alone creates no support obligation.
4. **Locate the owner.** Identify the single component responsible for interpreting/normalizing incoming representations; separate external dependency contract, local boundary conversion, domain semantics, and downstream consumers. Do not move authority into a second competing adapter.
5. **Design the correction.** Prefer one narrow, typed/canonical internal representation and explicit handling of each *documented or observed supported* external variant. Preserve semantic distinctions; fail clearly on invalid, ambiguous, or unsupported values. Do not guess future shapes or broadly catch all exceptions.
6. **Validate the repair.** Use the smallest check that exposes the failure and proves the required outcome at the affected entrypoint. Include invalid or ambiguous inputs when the distinction matters. Test old and new representations together only when both remain supported. Exercise real dependency versions where their behavior matters.
7. **Inspect the change surface.** Confirm no duplicate interpretation, shadow owner, newly hidden fallback, unintended API break, or performance/cost regression. Compare actual behavior after the fix, not only unit tests of the adapter.
8. **Report uncertainty.** Identify missing evidence that could change the conclusion. Revisit settled decisions only when requirements or relevant evidence change.

## DECISION RULES

- When an internal interface and all its callers change together, verify the result directly. Skip compatibility wrappers, approval requests and migration documents unless a current requirement calls for them.
- A disposable cache can be rebuilt. If the user still needs saved work, verify it opens intact, directly or after migration. Honor any explicit support commitments.
- If the two revisions differ because the underlying fact changed, do **not** force equal outputs.
- If the public dependency contract only permits one type, do **not** add speculative alternatives merely for imagined future-proofing.
- If multiple supported return shapes have the same meaning, adapt them at one rightful boundary and test semantic equivalence.
- If supported variants have different meanings, represent that distinction explicitly rather than flattening them.
- If a stable commit is unavailable or unverifiable, investigate current contracts; mark the historical comparison as unverified.

## DO NOT REPORT

- Intentional changes that preserve all remaining obligations, even if the old representation disappears.
- Differences caused by input, configuration, or environmental drift unless controlled for.
- A supposed regression inferred solely from a source diff, passing old tests, or a commit message.
- A reason to build generic normalization infrastructure without multiple real supported consumers or variants.

## NEIGHBORING SKILLS

- `canonical-consumer-contract-review`: a known canonical result grows more precise and a downstream consumer incorrectly depends on its former shape.
- `single-source-of-truth-review`: multiple independently accepted owners for the same fact.
- `semantic-redecision-review`: a consumer recomputes upstream meaning.
- `resolved-fact-regression-review`: a previously resolved fact is discarded and rebuilt.
- `test-contract-coupling-review`: tests freeze incidental internals instead of observable behavior.

This skill owns **historical behavioral contract recovery and durable repair design**. Route independently proven ownership defects to their narrow specialist rather than raising duplicate repairs.

## PREFER

Restore only the behavior still required. Express it in code and focused tests at the responsible boundary. Keep revision history in the review. Update docs only for a concrete reader need or explicit request.

## OUTPUT

Return `# Known-Good Contract Reconstruction` with:

- **Baseline:** historical/current revision, verification status, environment and evidence.
- **Contract:** observable promises, evidence, intentional changes, uncertain assumptions.
- **Divergence:** first relevant difference and its observable effect, if any.
- **Ownership:** external producer, canonical normalizer/owner, affected consumers.
- **Correction:** smallest fix for any demonstrated regression and why it covers supported variants.
- **Proof matrix:** applicable checks and results for the affected entrypoint and supported variants. Keep historical comparisons separate from current support.
- **Limits:** unchecked versions, uninspected paths, unresolved decisions.

End with exactly one:

- `FINDING` — reproduced or otherwise decisively established regression with a justified durable correction.
- `CLEAN` — verified scoped variants obey the established contract.
- `LEAVE ALONE` — the suspected regression is positively explained by intentional contract evolution or verified supported behavior; unresolved baseline or contract evidence belongs to `INSUFFICIENT EVIDENCE`.
- `INSUFFICIENT EVIDENCE` — baseline, contract, or divergence not established.

Report only observed test results. If implementing, follow the project's workflow and reuse or add a focused regression for each reproduced defect.

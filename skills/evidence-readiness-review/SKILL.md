---
name: evidence-readiness-review
description: Finds gates that qualify empty, ineligible or incomplete evidence under an established qualification contract.
license: MIT
---

# Evidence Readiness Review

Standalone, read-only qualification readiness review.

## INVARIANT

> **A positive qualification result is valid only after the evidence set is proven eligible, non-vacuous, and sufficient for the scope required by its governing qualification contract.**

## HUNT

Hunt for:
- empty datasets passing because there are zero violations;
- all-skipped or all-filtered suites reported as success;
- shadow, canary, diagnostic, or historical rows becoming the only score-bearing evidence;
- required task/risk/semantic slices missing while aggregate quality passes;
- an evaluator silently filtering out a population the governing contract still requires;
- unresolved ground truth included as if adjudicated;
- readiness checked after scoring instead of before it.

## PROVE

Establish the admitted qualification contract independently of candidate success. Hold that contract fixed and trace an evidence set missing a required eligibility or coverage condition through to a positive verdict. For example, a gate requires two populations, receives rows from only one and still qualifies both. Name the missing predicate and the claim it invalidates.

## DO NOT REPORT

Do not report optional sparse diagnostics that make no qualification, certification, or completeness claim. Do not require evidence outside the governing qualification scope merely because more data could exist.

If the pass requires the candidate to remove a population from the governing rule itself, `baseline-self-authorization-review` owns that policy change. If the rule's authority is unavailable, keep readiness unresolved.

## PREFER

Check eligible membership, required slices and adjudicated truth before scoring. Qualify only the scope established by the admitted rule.

## OUTPUT

Return `# Evidence Readiness Review` with governing qualification contract, required scope/slices, claimed qualification, observed evidence membership, missing prerequisite, vacuous/invalid pass path, corrected gate, verification.

Use `FINDING` for a proved qualification path missing a required prerequisite. Use `LEAVE ALONE` for an optional sparse slice that cannot affect qualification. `CLEAN` requires reconciling the governing slices and eligible membership for the named gate. Unresolved ground truth, authority, or coverage remains `INSUFFICIENT EVIDENCE` where no finding is proved.

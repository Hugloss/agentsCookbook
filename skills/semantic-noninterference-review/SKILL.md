---
name: semantic-noninterference-review
description: Finds conclusions that change when only inputs outside the declared semantic dependency or proof scope are modified.
license: MIT
---

# Semantic Non-Interference Review

Standalone, read-only metamorphic dependency review.

## INVARIANT

> **A semantic conclusion changes only when admitted evidence within its declared dependency or proof scope changes.**

## HUNT

Hunt for conclusions affected by:
- irrelevant repository additions;
- unrelated documents, tests, or metadata;
- equivalent task wording;
- incidental display metadata;
- unrelated evidence that is visible to the caller but irrelevant to this decision;
- iteration order or incidental neighboring candidates.

Also verify the converse: removing or changing decisive admitted evidence must be able to change the conclusion.

## PROVE

Establish the semantic dependency contract from the supported request and actual decision inputs; do not let a candidate label a relevant dependency out of scope. Construct or trace a counterfactual pair that changes only irrelevant evidence and compare semantic output. Use a control whose independently established correct answer changes to exclude a frozen implementation. Removing redundant support need not change the answer while another valid proof remains.

## DO NOT REPORT

Do not report a result change when the modified input is explicitly part of the declared semantic dependency or proof scope.

Use the changed input to select the owner. A page-size change that reverses a proved decision belongs to `bounded-authority-monotonicity-review`. A row forbidden by the caller's policy influencing selection belongs to `evidence-visibility-enforcement-review`. A staged report entering source membership belongs to `source-transport-contamination-review`. This skill owns cases such as adding a visible, unrelated document that changes the answer with those boundaries held fixed.

## PREFER

Declare semantic dependencies, isolate proof inputs from ambient context, and add paired irrelevant-change/decisive-change metamorphic tests.

## OUTPUT

Return `# Semantic Non-Interference Review` with conclusion, declared scope, irrelevant mutation, observed interference, decisive control mutation, correction, verification.

Use `FINDING` for proved influence from semantically irrelevant input, or `LEAVE ALONE` for a change explained by a governing dependency. `CLEAN` is limited to the inspected dependency contract and mutation classes. An unestablished scope or inconclusive control is `INSUFFICIENT EVIDENCE`. Distinguish traced counterfactuals from executed ones.

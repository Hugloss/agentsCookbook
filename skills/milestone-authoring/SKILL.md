---
name: milestone-authoring
description: Decomposes agreed work into small, independently closable milestones with observable acceptance and bounded verification.
license: MIT
---

# Milestone Authoring

Author or review executable work units, independent of tracker and runtime. Default to proposing milestones; do not create tracker records, execute work or change acceptance authority without authorization.

## INVARIANT

> Each milestone delivers one useful outcome that can be independently accepted on decisive evidence, without guessing material requirements or leaving an unsafe intermediate state. Milestone acceptance does not imply campaign acceptance; campaign qualification reuses applicable evidence and performs outstanding, invalidated or explicitly required checks.

## HUNT

Inspect the agreed requirements, current implementation, existing work units, owning contracts, prerequisites and available verification. Distinguish required outcomes from suggestions, investigation leads and already satisfied behavior. Look for broad tasks, overlapping obligations, hidden dependencies, ambiguous acceptance, and tasks that are merely individual edits or test commands.

## AUTHOR

1. Map each agreed obligation to an existing or proposed outcome. Reuse adequate work units; do not create duplicates. Preserve unresolved decisions and directly affected supported paths.
2. Split by independently useful and safe delivery boundaries, not files, commits, test cases or arbitrary counts. Prefer work that fits a short implementation-review-verification iteration; estimate from actual scope, not a mandatory time quota. Keep atomic changes together if splitting would leave broken behavior or compatibility.
3. Identify the existing owner and genuine prerequisites. Separate a prerequisite only if it can be accepted independently. Order dependencies before consumers, avoid cycles and distinguish blocked work from ready independent work. If material requirements are unknown, identify the decision or evidence needed; do not invent it.
4. Specify observable acceptance conditions before implementation, including relevant failure or boundary behavior. State what is outside scope without excluding directly affected obligations. Leave routine implementation choices to the implementer.
5. Select decisive verification from the actual owning contracts and available tests. Declare milestone acceptance, correction verification and campaign qualification separately. A convergence loop is not authorization to run V3 after every correction. Record the user's selected scope and any independently mandatory checkpoints; if broader optional qualification is desired, obtain authorization before expanding scope. A milestone may pass while campaign qualification remains outstanding. Do not claim shipping readiness until required campaign gates pass.

Select tooling checks by the contracts they exercise, not by their suite label. For example, a generated public contract change calls for regeneration and affected contract/consumer checks; a formatting-only correction calls for the applicable formatting check unless broader impact is established. Do not automatically rerun the complete tooling suite after either. Preserve required suite-level gates where policy or impact warrants them.

Before repeating a failed expensive check, inspect available bounded diagnostics: failing test identifiers, relevant error summaries, command, candidate identity and retained artifact references. Distinguish unavailable or truncated evidence. Investigate shared prerequisite, fixture or environment failures before treating a large failure count as independent defects. If diagnostics are insufficient, use the smallest authorized diagnostic rerun and prefer improving the existing evidence owner when a demonstrated gap requires it; do not introduce a parallel evidence store. A diagnostic rerun is not a qualification pass.

Reuse evidence only when its applicability to the behavior, candidate and material environment is established. Preserve mandatory broader checks; do not demand repeated unrelated checks or treat skipped checks as passes.
6. Review the resulting set against the original obligations and simulate the next action for each ready milestone. Combine artificial fragments; split genuinely independent outcomes. Identify any unresolved obligation rather than declaring the plan complete.

## MILESTONE CONTRACT

Use a compact ticket-like format. Share common completion rules across a batch instead of repeating boilerplate.

- **ID and title:** stable local identifier and action-oriented outcome.
- **Objective and scope:** one useful result, affected owner or area, and material exclusions.
- **Dependencies and Definition of Ready (DoR):** actual prerequisites, available context, unresolved decisions; ready or blocked with reason.
- **Acceptance criteria:** observable required behavior and relevant negative controls, not prescribed edits or a generic quality claim.
- **Verification:** decisive existing evidence or focused checks, required broader gates, and unavailable evidence.
- **Definition of Done (DoD):** acceptance proved, applicable checks passed, review findings resolved, supported behavior and ownership preserved, and no unrelated changes. Record the evidence and its applicable scope.

For investigation milestones, the useful outcome may be a bounded evidence-backed decision, including a negative result. Do not equate that decision with implementation of a capability.

## VERIFICATION SCOPE

Declare the decisive checks and their scope before execution. Use these optional classifications, not mandatory sequential stages:

- V0 — Inspection of relevant source, ownership and contracts.
- V1 — Targeted verification of changed behavior.
- V2 — Integration verification of affected consumers and shared boundaries.
- V3 — Full qualification at user-authorized or governing-policy checkpoints.

The user or governing policy determines mandatory gates; select the smallest sufficient checks within those requirements. Escalate scope when affected contracts, invalidated evidence or declared checkpoints justify it. Do not silently omit mandatory checks or rerun unrelated suites merely because another iteration began.

Reuse evidence only when its applicability to the current candidate is established from relevant behavior, dependencies, verification definitions and material execution conditions. A new commit alone does not invalidate everything; an unchanged test file alone does not prove validity. Investigate uncertain impact before reuse. When required evidence is invalidated, mark the affected acceptance no longer current until restored; preserve unaffected acceptance and evidence.

## PROVE

A proposed milestone is ready only when the implementer can identify the next action, authority, prerequisites and acceptance evidence without guessing material behavior. A set is ready only when every agreed obligation has a covering outcome or an explicit unresolved disposition, dependencies are feasible, and no split permits an unsafe intermediate state.

For a review finding, identify the exact obligation, defective boundary or acceptance condition, and the concrete consequence even if the stated work succeeds. Show the smallest correction. Missing source or requirements remain insufficient evidence, not proof of a defect.

During execution, an existing satisfied outcome may close without edits or redundant checks if applicable evidence proves acceptance. A failed check keeps the obligation open; correct the affected behavior and repeat necessary verification. Do not weaken acceptance or hide failures to close a milestone. A genuine blocker remains open; unrelated eligible work may proceed under the host's authority. Repeated failures require reassessment of the cause, verification scope, approach and milestone boundaries. Split only at independently acceptable, safe boundaries; do not repeat an unchanged failing approach without new evidence or an authorized retry policy. Escalate unresolved material decisions or exhausted authorized bounds instead of prescribing infinite retries. The host owns execution, scheduling, persistence and retry policy.

## DO NOT REPORT

Do not report a large atomic change as defective merely because it exceeds a preferred iteration size. Do not split a single guarantee into independently closed test cases, individual edits, or PR steps. A shared verifier may prove multiple outcomes. An already satisfied requirement needs no manufactured change. A plan, merge, negative experiment, or skipped check is not proof of delivered behavior.

## PREFER

Prefer the smallest independently acceptable outcome, existing owners and applicable evidence. Use tracker-specific backlog management for persistent issue creation or transfer, plan completeness and sequencing reviews for deeper gaps, verification-locality review for competing verifier selection, and campaign closure review for shipping qualification. These are neighboring responsibilities, not mandatory prerequisites to direct use of this skill.

Example: "Preserve unknown timing in the execution timeline" is one outcome. Acceptance distinguishes missing timing from recorded zero and preserves valid intervals; verification uses existing interval and presentation checks. Separate tickets for each assertion or helper edit add no independent value. If canonical timing is unavailable, identify that prerequisite rather than fabricate it.

## OUTPUT

Return the proposed or revised milestone set, dependency order, obligation coverage, and unresolved decisions. For each milestone distinguish READY, BLOCKED, or SATISFIED (only with applicable evidence). When reporting execution evidence, distinguish PASSED, FAILED, BLOCKED and authorized NOT_APPLICABLE or REJECTED dispositions; none of the latter substitutes for a required outcome. Preserve the reason and any outstanding obligation.

For reviews use FINDING for proved defects, LEAVE ALONE for justified grouping or existing adequate scope, INSUFFICIENT EVIDENCE for unresolved inputs, and CLEAN only for the fully reconciled declared planning boundary. A clean plan is not a completed implementation. For execution reviews, CLEAN requires evidence of coverage bound to the reviewed candidate and declared scope; it does not require manufactured per-requirement findings. FINDING requires a concrete defect bound to its affected obligation and evidence. Neither verdict extends beyond its reviewed scope.

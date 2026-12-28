---
name: milestone-authoring
description: Decomposes agreed work into small, independently closable milestones with observable acceptance and bounded verification.
license: MIT
---

# Milestone Authoring

Author or review work units independently of tracker and runtime. Default to proposals. Create records, execute work or change acceptance criteria only as authorized.

## INVARIANT

> Each milestone delivers one useful outcome that can be independently accepted on decisive evidence without guessing material requirements or leaving an unsafe intermediate state. Accepting one outcome leaves all other milestone and campaign obligations intact.

## HUNT

Start with what the user wants to do now, who will use it and under what conditions. Check the current implementation, contracts, earlier plans and available evidence against that scope. Separate current requirements from future deployment decisions, leads and completed work. Look for broad tasks, overlapping obligations, hidden dependencies, ambiguous acceptance, and tasks that are merely individual edits or test commands.

## AUTHOR

1. Map every agreed obligation and directly affected supported path to an outcome. Reuse adequate work units and flag uncovered or unresolved requirements. When milestones overlap, identify who owns the result and which consumers depend on it.
2. Split where a useful outcome remains safe if later work never ships. Prefer a short implementation and verification cycle when feasible. Keep atomic changes together. Never defer a necessary correction or weaken acceptance to meet a time estimate.
3. Identify the owner and genuine prerequisites. Separate a prerequisite only if it can be accepted independently. Order producers before consumers and check for cycles. Resolve omissions in agreed work. Investigate missing or conflicting evidence only when it affects a current decision. Continue independent work.
4. Specify what a user or caller can do or distinguish after the change, including relevant failure cases. State material exclusions and leave routine implementation choices to the implementer.
5. Identify which checks establish the milestone, which must be repeated after a correction and which qualify the overall campaign. Record the governing requirement for each mandatory checkpoint.
6. Expand numbered ranges and compare each ID, meaning and acceptance check with the original obligations. A shared milestone may cover several IDs. Check for merged, missing, duplicated or shifted definitions even when totals match. Walk the next action for each ready milestone and check that each dependency can supply the result its consumer needs.

### What can start independently?

For each proposed dependency, name the input or safety condition the consumer needs. If the predecessor slipped, what could still be done and verified correctly? A safety check against current behavior or a diagnosis on pinned inputs can often start before a redesign. Keep the agreed sequencing for changes that actually need the decision. Repeat affected checks when their subject changes.

Separate measurement, decision and implementation when each produces a useful handoff. If an investigation determines the size of the fix, scope the investigation now and defer the estimate until its findings are available. Keep coupled changes together when partial delivery would break a guarantee.

### Who can clear a prerequisite?

Default to work an agent can complete and verify within existing authority. Specify the evidence that lets the next step start. Independent review can come from a separate eligible agent where the contract permits. Preserve reviewer separation and every required check. The author cannot approve its own exception.

Reserve human decisions for explicit user or policy requirements and sensitive actions outside delegated authority, such as disclosing restricted data or committing unapproved spend. Name the exact action, reason and approval needed. Investigate material gaps within the available authority.

## MILESTONE CONTRACT

Share common rules across a batch. For each milestone give its stable local ID, action-oriented title and the following details. Describe the reason for change with current evidence when the governing contract requires it. Distinguish a lead from a demonstrated cost or failure.

- **Scope** — useful result, owner, affected paths and material exclusions.
- **Definition of Ready** — prerequisites, available context, unresolved decisions and current status with reason.
- **Acceptance** — observable required behavior and relevant negative controls.
- **Verification** — decisive existing evidence or planned checks, their scope and unavailable evidence.
- **Definition of Done** — all acceptance criteria proved, mandatory milestone checks passed, material findings resolved and supported behavior and ownership preserved. Record the evidence and its scope. Keep unrelated work separate.

Before an investigation starts, define the question, evidence needed for either answer and next action for each outcome. A complete trial that misses its target can close the investigation with evidence. Record the next action and keep the unmet delivery criterion with its owner. Missing observations leave the decision unresolved. Never turn a delivery commitment into an experiment just because a result was unfavorable.

## VERIFICATION SCOPE

Declare checks and scope before execution. These labels are optional and can be used independently.

- V0 — Inspection of relevant source, ownership and contracts.
- V1 — Targeted verification of changed behavior.
- V2 — Integration verification of affected consumers and shared boundaries.
- V3 — Full qualification at user-authorized or governing-policy checkpoints.

Derive mandatory gates from the user's requirements and applicable policy. A candidate cannot relax its own acceptance rules without independent approval. Keep required checks visible even when execution is unauthorized. Obtain authorization before adding optional qualification. A milestone may close while a release-only V3 check is outstanding. If policy requires that check for the milestone itself, keep the milestone open until it passes.

Choose the smallest check that proves the outcome. For a personal prototype used by a few people, a walkthrough may settle a visible change. Skip speculative guards for minor glitches that are easy to notice and undo. Keep required checks and address concrete risks such as silent data loss in ordinary use. Base compatibility work on supported consumers and load tests on actual or explicitly required demand. Avoid unrelated reruns.

Reuse evidence only when the relevant behavior, dependencies, verification definitions and material execution conditions still apply to the candidate. A new commit alone does not invalidate every result. An unchanged test file alone cannot prove reuse. Reassess affected milestones and their dependents when a prerequisite changes. Reopen affected acceptance until evidence is restored or confirmed applicable. Preserve unaffected results.

## PROVE

- `READY` — Prerequisites are satisfied and the implementer can identify the authorized next action and how to prove acceptance without guessing material behavior.
- `BLOCKED` — A prerequisite, decision or authority is missing. Name what would unblock it. A planned prerequisite can make a sequence feasible while its consumer remains blocked.
- `SATISFIED` — Applicable evidence proves the Definition of Done, even if no edits or new checks were needed.

List the ready subset separately. Marking an obligation unresolved cannot substitute for covering it. The set is ready only when all required outcomes are covered, dependencies are feasible, no split leaves an unsafe state and every unfinished milestone is ready. Independent work may proceed while other milestones are blocked.

For a finding, identify the exact obligation, defective boundary or acceptance condition, the consequence under the proposed plan or observed execution, and the smallest correction. Distinguish a demonstrably omitted requirement from an unavailable contract.

### Failed checks and retries

Preserve the observed failure against the gate it affects. If a required suite stops during fixture setup, the suite failed and the unexecuted behavior remains unverified. Keep that gate open. Correct product behavior only when evidence implicates it. A demonstrated regression reopens affected milestones even if a narrower check passed.

Before repeating an expensive failure, inspect the command, candidate, failing test IDs, relevant diagnostics and available artifact references. Trace shared setup failures before counting independent defects. For truncated evidence, use the smallest authorized diagnostic rerun. Improve the existing evidence source where necessary. A diagnostic pass cannot replace required qualification.

Reassess repeated failures, the approach, verification scope and safe boundaries. Retry unchanged work only with new evidence or an authorized retry policy. Record unresolved decisions or exhausted bounds against the affected work. The host owns execution, scheduling, persistence and retries.

## DO NOT REPORT

Do not report a large atomic change as defective merely because it exceeds a preferred iteration size. Do not split a single guarantee into independently closed test cases, individual edits, or PR steps. A shared verifier may prove multiple outcomes. An already satisfied requirement needs no manufactured change. A plan, merge, negative experiment, or skipped check is not proof of delivered behavior.

## PREFER

Prefer the smallest independently acceptable outcome, existing owners and applicable evidence. Use tracker-specific backlog management for persistent issue creation or transfer, plan completeness and sequencing reviews for deeper gaps, verification-locality review for competing verifier selection, and campaign closure review for shipping qualification. These are neighboring responsibilities, not mandatory prerequisites to direct use of this skill.

When coding agents are the users, start with a real task and the information available at the first decision. For example, can an agent starting from the repository instructions find where retries are counted and which test proves it? Fix the point where it has to guess. A file inventory or a longer guide alone cannot establish that improvement. Claims about savings need a comparable observation of the same task.

## OUTPUT

Return the proposed or revised milestones, statuses, dependency order, obligation coverage and open decisions. Report campaign qualification separately. Never infer shipping readiness from milestone completion alone.

When execution evidence exists, record the candidate, scope, result and reason for each relevant check. Distinguish `PASSED`, `FAILED`, `BLOCKED`, `NOT_RUN` and `UNKNOWN`. Preserve authorized `NOT_APPLICABLE` or `REJECTED` decisions with their authority. Neither discharges an outstanding requirement.

For reviews, preserve confirmed findings alongside any unresolved scope.

- `FINDING` — A concrete defect is proved for an identified obligation.
- `LEAVE ALONE` — Evidence justifies the questioned grouping or existing scope.
- `INSUFFICIENT EVIDENCE` — Missing material inputs prevent judgment.
- `CLEAN` — The entire declared boundary was inspected with no defects or material unknowns. A planning review establishes only plan quality. For execution, require current acceptance evidence for every in-scope obligation and passing results for all required checks on the reviewed candidate.

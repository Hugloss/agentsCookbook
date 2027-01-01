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

Start with what the user wants to do now, who will use it and under what conditions. Check the implementation, contracts and earlier plans against that scope. Look for overlapping work, hidden dependencies, invented prerequisites and ambiguous acceptance. Carry settled choices through revisions and later runs without asking again unless requirements or relevant evidence change.

### Personal use

Plan the shortest path to a working result. Leave speculative safeguards out of readiness, acceptance and follow-ups. Omit boilerplate about skipped precautions.

- For private learning and prototypes, defer reviews of future production, sharing or sales. Skip routine license research and legal approval for ordinary public downloads without a login, payment or terms prompt. Keep actual restrictions, privacy and required permissions scoped to the intended use.
- Change an internal interface and its callers together without seeking backward compatibility approval or adding a legacy wrapper. A disposable cache can be rebuilt. If a supported caller or saved work still needs the old format, include a way to read or migrate it and verify that outcome. Honor explicit support commitments.
- Express intent through names, structure and tests. Include docs when requested or when a reader needs them to use or maintain the result. Update the relevant instructions once the behavior is verified. Keep agent scratch notes, iteration logs and repository history out of docs.

## AUTHOR

1. Map every agreed obligation and directly affected supported path to an outcome. Reuse adequate work units and flag uncovered or unresolved requirements. When milestones overlap, identify who owns the result and which consumers depend on it.
2. Split where a useful outcome remains safe if later work never ships. Prefer a short implementation and verification cycle when feasible. Keep atomic changes together. Never defer a necessary correction or weaken acceptance to meet a time estimate.
3. Identify the owner and genuine prerequisites. Separate a prerequisite only if it can be accepted independently. Order producers before consumers and check for cycles. Resolve omissions in agreed work. Investigate gaps only when they affect a current decision.
4. Specify what a user or caller can do or distinguish after the change, including relevant failure cases. State material exclusions and leave routine implementation choices to the implementer.
5. Identify which checks establish the milestone, which must be repeated after a correction and which qualify the overall campaign. Record the governing requirement for each mandatory checkpoint.
6. Expand numbered ranges and compare each ID, meaning and acceptance check with the original obligations. A shared milestone may cover several IDs. Check for merged, missing, duplicated or shifted definitions even when totals match. Walk the next action for each ready milestone and check that each dependency can supply the result its consumer needs.

### What can start independently?

For each dependency, name the first action that needs the input. Continue independent discovery, implementation and testing. If one condition affects only a final measurement, keep the earlier work ready and show the measurement separately under the same ID. Block the whole milestone only if no useful safe step remains.

For example, build the evaluator and test the split logic with fictional records. Measure real accuracy only on the required reviewed data. A reference catalog cannot supply missing labels, and a passing fixture cannot establish accuracy. Keep the real result unmeasured until verified.

Separate measurement, decision and implementation when each produces a useful handoff. If an investigation determines the size of the fix, scope the investigation now and defer the estimate until its findings are available. Keep coupled changes together when partial delivery would break a guarantee.

### Who can clear a prerequisite?

Check prior decisions, available catalogs, configured inputs, existing evidence and authorized acquisition routes before asking. If necessary, request the smallest missing decision or safe reference once. Avoid asking for private contents. Reuse the answer while its scope holds.

Use optional labels only for demonstrated needs. Choose `Needs human input` for a required decision or participant, `Needs local files` for unavailable files or datasets, `Needs source permission` for a specific use lacking required permission and `Needs external environment` for an unavailable host, device or service.

Use `Waiting for event` when only a natural occurrence can supply an observation. Check existing runs before waiting for the next one. Use `Conditional` for optional work triggered by a decision or measurement. For example, measure startup now and change the timeout only if it causes a supported launch to fail. A justified deferral can settle the decision without implementing the change.

Keep each condition on the action it affects. State when to revisit it and clear it when resolved. Derive readiness from the actual dependency. A label, failed check or pending CI run alone cannot block independent work.

Preserve required independent review and use a separate eligible agent where permitted. The author cannot approve its own exception. Reserve human decisions for explicit requirements or sensitive actions outside delegated authority, such as disclosing restricted data or committing unapproved spend.

## MILESTONE CONTRACT

State common rules once in the handoff. Give each milestone a stable local ID and action-oriented title. Combine the details below in a short entry for simple work. Where required, explain the need with current evidence. Distinguish a lead from a demonstrated cost or failure.

- **Scope** — useful result, owner, affected paths and material exclusions.
- **Definition of Ready** — prerequisites, available context, unresolved decisions and current status with reason.
- **Acceptance** — observable required behavior and relevant negative controls.
- **Verification** — decisive existing evidence or planned checks, their scope and unavailable evidence.
- **Definition of Done** — all acceptance criteria proved, mandatory milestone checks passed, material findings resolved and supported behavior and ownership preserved. Record the evidence and its scope. Keep unrelated work separate.

Before an investigation starts, define the question, evidence needed for either answer and next action for each outcome. A complete trial that misses its target can close the investigation with evidence. Record the next action and keep the unmet delivery criterion with its owner. Missing observations leave the decision unresolved. Never turn a delivery commitment into an experiment just because a result was unfavorable.

### Large generated data

When work generates a large file or many files that add up across runs, identify what needs to be retained. For bulk data to be versioned in the repository, **explicitly require Git LFS** in the milestone’s acceptance criteria. Name the data types and repository paths, estimate sizes per run and across retained versions, and check repository policy, access, storage quotas and download budgets before publishing. Use observed sizes or a representative sample when volume is uncertain.

For example, track `runs/*/samples/*.parquet` in the repository's `.gitattributes` before adding the samples. Keep small fixtures, manifests and readable results, including failures, in ordinary Git. Exclude disposable caches. Verify that Git contains LFS pointers and a fresh checkout can fetch the actual data and match the original sizes and hashes.

If policy, access or capacity prevents LFS use, identify the affected publication step and the decision needed. Continue independent work. Preserve required evidence. Never silently fall back to ordinary Git or assume permission to incur charges or rewrite history.

## VERIFICATION SCOPE

Declare checks and scope before execution. These labels are optional and can be used independently.

- V0 — Inspection of relevant source, ownership and contracts.
- V1 — Targeted verification of changed behavior.
- V2 — Integration verification of affected consumers and shared boundaries.
- V3 — Full qualification at user-authorized or governing-policy checkpoints.

Derive mandatory checks from the user's requirements and applicable policy. A candidate cannot waive its own obligations. Keep required checks visible even when execution is unauthorized. Omit unrequested optional qualification. A release-only check can wait for release. A required milestone check must pass before closure.

Choose the smallest check that proves the outcome. A walkthrough may settle a visible change. Skip speculative guards for minor reversible glitches. Address concrete risks such as silent data loss in ordinary use. Base load tests on actual or explicitly required demand.

For each proposed test, name a realistic failure it would catch and the observable result that exposes it. If an existing check already catches it, reuse it. Check what a combined command runs before scheduling its parts separately.

Reject tests that freeze prose, line breaks, headings, old checkpoint links or private implementation details. For a documented limit, exercise the real boundary with valid and invalid inputs. For setup guidance, try the documented command. A harmless rewrite should pass. Require an exact string only when a consumer depends on that exact value, such as a protocol token.

When a harmless edit breaks a test, trace the protected requirement. Retain checks of real architectural boundaries. Replace any lost failure detection before removing a brittle assertion. Delete wording-only assertions without inventing replacements. If the requirement is unclear, flag that gap. Never rewrite useful code or docs to satisfy a stale assertion.

Reuse results across milestones and runs while the relevant behavior, dependencies, check and execution conditions still apply. A new commit alone does not invalidate evidence. An unchanged test file alone cannot prove reuse. When a prerequisite changes, reassess affected milestones and dependents. Reopen only affected acceptance and repeat only invalidated or explicitly required checks.

## PROVE

- `READY` — Prerequisites are satisfied and the implementer can identify the authorized next action and how to prove acceptance without guessing material behavior.
- `BLOCKED` — A required input, decision or authority is missing for the named action. Give the condition that clears it. Keep independent actions visible as `READY`.
- `SATISFIED` — Applicable evidence proves the Definition of Done, even if no edits or new checks were needed.

List the ready subset separately. Marking an obligation unresolved cannot substitute for covering it. The set is ready only when all required outcomes are covered, dependencies are feasible, no split leaves an unsafe state and every unfinished milestone is ready. Independent work may proceed while other milestones are blocked.

For a finding, identify the affected outcome, defective boundary or acceptance condition, consequence and smallest correction. For an invented blocker, show why the agreed use can proceed without it. Distinguish an omitted requirement from an unavailable contract.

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

Return the proposed or revised milestones, statuses, dependency order, obligation coverage and any open decisions. Report campaign qualification separately when applicable. Never infer shipping readiness from milestone completion alone.

When execution evidence exists, record the candidate, scope, result and reason for each relevant check. Distinguish `PASSED`, `FAILED`, `BLOCKED`, `NOT_RUN` and `UNKNOWN`. Preserve authorized `NOT_APPLICABLE` or `REJECTED` decisions with their authority. Neither discharges an outstanding requirement.

For reviews, preserve confirmed findings alongside any unresolved scope.

- `FINDING` — A concrete defect is proved for an identified obligation.
- `LEAVE ALONE` — Evidence justifies the questioned grouping or existing scope.
- `INSUFFICIENT EVIDENCE` — Missing material inputs prevent judgment.
- `CLEAN` — The entire declared boundary was inspected with no defects or material unknowns. A planning review establishes only plan quality. For execution, require current acceptance evidence for every in-scope obligation and passing results for all required checks on the reviewed candidate.

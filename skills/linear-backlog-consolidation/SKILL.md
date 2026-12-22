---
name: linear-backlog-consolidation
description: Keep Linear within an issue budget by moving detailed work to GitHub and preserving every requirement and short delivery gate.
license: MIT
---

# Linear Backlog Consolidation

Standalone planning and migration method. Use read-only review by default; change trackers only when the user requests it and the destination is authorized.

## INVARIANT

> Each outstanding obligation has one discoverable implementation owner, a small independently closable delivery gate, and preserved acceptance, dependencies and evidence. Tracker consolidation must never masquerade as delivery.

## HUNT

- Establish the actual workspace plan limit, counting rule, active and archived totals, auto-archive delay and available headroom from current settings or official documentation. Do not assume closing frees capacity immediately. Reserve space for active work; review before adding issues.
- Inventory paginated active Linear issues and existing GitHub issues, PRs and repository plans; record stable IDs, scope, priorities, statuses, acceptance, explicit and parent dependencies, evidence and unresolved decisions. Separate already proved work from partially delivered, blocked, optional and unverified work.
- Detect broad program parents that cannot close for weeks, microtickets duplicating repository work, and multiple trackers owning the same obligation. Check project visibility before choosing a destination; private evidence, credentials, personal paths and sensitive decisions remain in a permitted private tracker. Never paste private tracker descriptions into a public repo.

## PROVE

1. Reconcile each source requirement independently against current default-branch code, exact merged PR and applicable tests or recorded qualification. A merged PR or nearby test is not sufficient if acceptance is broader. Preserve negative results and NOT_RUN, BLOCKED, UNKNOWN or conditional cells. Only mark truly delivered or explicitly accepted negative dispositions complete.
2. Build a routing map from every source ID and outstanding acceptance unit to one canonical GitHub task or, when sensitive or no permitted destination exists, a private Linear task. Retain the source ID, dependencies (including cross-project edges), priority/risk, prerequisites, verification command or evidence, and exact exit criteria. Reuse an adequate existing issue rather than creating a duplicate. Inspect comments for newer requirements and avoid exposing private context.
3. Split GitHub work into one reviewable change, testable investigation, or exact qualification cell with a clear stop condition, usually achievable in one short work session or a few days. If a scope would sit open for a week, split at a meaningful evidence boundary; never split atomic invariants or create tracking-only issues for every PR step. A roadmap/index may link tasks but does not gate their individual closure.
4. Keep Linear as a bounded queue of independently closable current delivery gates, not a second repository backlog. A gate links one or a few related ready GitHub tasks, states what makes it complete and which prerequisites block it; later tasks remain discoverable in GitHub rather than requiring an open program parent. Use a project for grouping, not a permanently open issue. Preserve explicit blockers; do not activate dependent work because an old tracking record was canceled.
5. For a migration, create or update the authorized destination first, independently fetch it back, verify every mapped acceptance unit and edge, then update Linear. Retain private details and a direct destination link in the old record. Mark transferred issues canceled/duplicate with an explicit **transferred, not delivered** disposition; do not mark Done. Detach misleading parent-child archive blockers only when the mapping and dependencies survive. Never delete records to meet a quota.
6. Re-list both trackers after changes. Reconcile the original universe into completed, retained, transferred and unresolved; check for missing/doubled keys, missing destination content, changed dependencies, cross-visibility leakage and stale statuses. Report observed counts and the future count after auto-archive separately. Fail closed per item: if creation/readback fails or sensitive scope has no permitted destination, retain the original open.

## DO NOT REPORT

Do not treat a long-lived project, an evidence-required external blocker, or well-bounded independent issues as waste merely because they consume quota. A correctly labeled negative qualification is not an implemented capability. A transfer is not a product completion. Do not report a projected count as current or use a plan limit assumed from memory.

## PREFER

One primary implementation tracker; small measurable gates; explicit source-to-destination links; limited work in progress. Before creating a Linear issue, check existing gates, budget and whether a GitHub task alone suffices. For example, put schema generation, a UI pilot and installed-wheel verification in separate GitHub issues; promote the current bounded delivery to Linear, not a months-long modernization umbrella. For public repositories publish only reviewed non-sensitive requirements and leave private execution evidence at its original authorized owner.

## OUTPUT

Return a bounded inventory and before/after counts, source-to-destination map, precise closed vs transferred disposition, open blockers and privacy/archival exceptions, and the post-write readback result. Report `FINDING` for demonstrated duplicated or lost responsibility, `CLEAN` only after complete reconciliation in the declared scope, `LEAVE ALONE` for justified separate tracking, and `INSUFFICIENT EVIDENCE` where membership, acceptance or destination verification is missing. A planned migration is not an executed migration.

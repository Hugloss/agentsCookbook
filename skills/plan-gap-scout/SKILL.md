---
name: plan-gap-scout
description: Finds required implementation work with no covering step or change, including missed callers, migrations and cleanup.
license: MIT
---

# Plan Gap Scout

Standalone, read-only completeness review. Amend a usable direction; do not rewrite it for style.

## INVARIANT

> **Each directly affected obligation needs an action that covers it.**

## HUNT

Check which users and versions are in scope. If a prototype starts fresh with disposable data, an old file format alone does not justify a migration. If users must reopen what they save today, a missing read path for the new format is a gap.

Hunt for:
- missing callers, migrations, cleanup, deletion, docs, or tests;
- callers or supported variants left outside an otherwise complete change;
- required failure or recovery behavior with no implementing action;
- obsolete paths that would survive the change.

## PROVE

Trace a requirement to a supported caller, transition or deliverable. For agent guidance, follow a real question from the instructions or help the agent sees first to the defining code and its direct check. A correct guide can still be unreachable from that starting point. For a tool result, follow the fact through the response the caller actually receives.

Check whether a listed action, shared implementation or verified reference already covers it. Report the uncovered obligation, its consequence even if all listed steps succeed, and the smallest amendment. Missing evidence about a required path leaves its coverage unresolved. A hypothetical future caller creates no missing task.

## DO NOT REPORT

One shared migration can cover several entrypoints. If the migration is included but scheduled after the step that needs it, `implementation-dry-run` owns the broken sequence. If the work is covered and its acceptance check is missing, `validation-gap-finder` owns the proof gap. Require new tests or docs here only when they are themselves required deliverables. Missing filenames and deliberately historical references alone are not gaps.

## PREFER

Return the smallest missing work that makes the current direction complete and implementable.

## BUILD REVIEW MODE

When input starts with `BUILD REVIEW MODE`, map required work to the supplied change. A missing required migration guide is an uncovered deliverable. A diff that wires only one of two supported dispatchers may also prove a behavioral failure in the other dispatcher. Record that consequence and its evidence once under `source-change-review` in the work map. An absent plan step alone cannot establish what the product does.

Return `# Build Gap Review` with inspected scope, blocking findings, non-blocking findings, missing validation/evidence, concrete fixes, and remaining risk. Use `None` only after all material obligations within that scope were checked; otherwise preserve `INSUFFICIENT EVIDENCE` for unresolved coverage.

## OUTPUT

Otherwise return `# Plan Gap Review` with inspected obligations, covering actions, missing work/leftovers, affected owners, concrete amendments and unresolved evidence. A bounded no-gap conclusion requires the same completed obligation check as build review. Keep proved gaps visible alongside unresolved obligations.

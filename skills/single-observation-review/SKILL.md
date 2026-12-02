---
name: single-observation-review
description: Finds logical operations that rescan, reread, reparse, or rebuild the same input world instead of reusing one artifact.
license: MIT
---

# Single Observation Review

Standalone, read-only repeated-observation review.

## INVARIANT

> **Within one operation, reuse an available observation when it already satisfies the next stage's input and freshness requirements.**

## HUNT

Trace a real operation from source/config to discovery, reading/parsing, authoritative graph/artifact, and later stages. Hunt for:
- second dependency/include/repository walks;
- rereads or reparses;
- repeated config/capability discovery;
- equivalent graph reconstruction;
- later stages that receive raw source/path even though the analyzed artifact already exists.

## PROVE

Name one logical operation, its required observation lifetime, and the exact input scope. Trace the first artifact and the later read, parse or walk. Identify the work that disappears by passing the artifact forward and prove its contents and freshness satisfy the later consumer. If the artifact lacks a field, establish that the first pass already observes it and can retain it for the required lifetime. If two stages walk the same tree and the second needs only the first walk's entries, reusing those entries removes the work even on an immutable revision. A mixed-version result caused by that repeat is a consequence of the same finding.

## DO NOT REPORT

Do not report trivial recalculation, reads of different scopes, intentional fresh observation after a mutation, or independent trust-boundary verification. Preserve streaming/chunked reads whose combined scope is one observation. Do not solve a second observation with a hidden cache or registry.

If the operation requires both reads and only fails because their revisions differ, `stable-observation-snapshot-review` owns the consistency defect.

## PREFER

Build once, pass the exact artifact forward, and add only facts that naturally belong in that artifact. Delete duplicate walkers/readers/builders.

## OUTPUT

Return `# Single Observation Review` with operation/input scope, freshness contract, both traced observations, reusable artifact, concrete repeated work or consistency risk, smallest API correction and verification.

Use `FINDING` for proved unnecessary re-observation; `CLEAN` only when the declared operation's observation paths were traced and no unnecessary re-observation remains; `LEAVE ALONE` for independently required freshness or verification; otherwise `INSUFFICIENT EVIDENCE`.

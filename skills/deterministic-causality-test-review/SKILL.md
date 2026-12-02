---
name: deterministic-causality-test-review
description: Finds tests that use elapsed time or scheduler luck to establish a required order of events.
license: MIT
---

# Deterministic Causality Test Review

Standalone, read-only timing/nondeterminism review.

## INVARIANT

> **Tests should control causality, not hope timing produces it.**

## HUNT

Hunt for sleeps, arbitrary delays, polling, retry-until loops, timeout inflation, timestamp ordering, uncontrolled background work, and race-sensitive callback delivery. Translate each wait into the actual event relationship it needs.

## PROVE

Show the required causal sequence, the condition the test actually observes, and a supported ordering that produces a false pass, false failure, or unnecessary wait. Inspect whether production exposes a completion/transition contract and whether the test correlates it to the correct operation. Reproduce flakiness deterministically where evidence permits; a decisive ordering trace is also valid, but a timing smell alone is not a finding.

## DO NOT REPORT

Do not replace one arbitrary delay with a longer one. Do not use fake time when the behavior under test is real scheduler/integration timing.

Do not report bounded polling of an external, operation-correlated completion state merely because it polls when no direct completion signal is available. Require a deadline, bounded reads, and useful failure evidence. A polling interval or a test of an actual timer contract is not an arbitrary completion assumption.

## PREFER

Use controlled promises, barriers, fake clocks where appropriate, explicit callbacks, sequence/operation IDs, and observable completion states. Fix missing production completion contracts when that is the root cause.

If the test guesses that a worker ran before an assertion, trace that scheduling assumption here. If it awaits a specific integration observer but the observer can miss the response or accept the wrong operation, `event-driven-test-verification` owns inspection and repair of that observation path.

## OUTPUT

Return `# Deterministic Causality Test Review` with inspected waits/triggers, proved causal defects, unresolved timing leads, deterministic test pattern, production changes if needed, and verification. Report which reproductions actually ran. Use `FINDING` for the established wrong ordering/wait; `CLEAN`/`LEAVE ALONE` requires the scoped waits to have justified causal or bounded-polling contracts. Missing completion semantics remains `INSUFFICIENT EVIDENCE`.

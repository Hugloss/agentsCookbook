---
name: unknown-state-collapse-review
description: Finds unknown, missing, incomplete, stale, or invalid states silently collapsed into zero, false, empty, absent, or success.
license: MIT
---

# Unknown State Collapse Review

Standalone, read-only uncertainty semantics review.

## INVARIANT

> **Unknown, missing, incomplete, stale, and invalid are distinct states until an explicit contract proves they may be collapsed.**

## HUNT

Hunt for:
- missing metrics defaulted to zero;
- unknown booleans coerced to false;
- missing evidence represented as empty evidence;
- stale or invalid receipts treated as current absence;
- an unavailable individual observation serialized as an ordinary value;
- default values that erase whether a fact was observed;
- serializers that omit uncertainty and readers that reconstruct certainty.

## PROVE

Trace the distinct source states to the point where they look identical. Show the resulting wrong decision in a consumer, or show that the promised public result itself loses a required distinction. For an agent reading a report, compare the complete responses for a genuine zero and an unavailable reading. Identify the question the caller can no longer answer. Do not infer what the agent actually did.

## DO NOT REPORT

When the disputed distinction is specifically exception/failure meaning or retryability, use `failure-contract-review`. Do not report an explicit domain contract that intentionally equates the states. A zero placeholder can be unambiguous when the same response reliably marks the value unavailable.

A missing sensor reading recorded as zero loses the state of one value. A search that finds no matching sensors in a partial inventory and concludes none exist makes a claim about the whole search scope. Use `negative-evidence-admissibility-review` for that absence claim, even when its result is stored as `false`.

## PREFER

Use explicit tagged states or separate value/status fields. Preserve uncertainty through serialization and projections.

## OUTPUT

Return `# Unknown State Collapse Review` with the source states, collapse point, caller-visible consequence, canonical representation, correction and verification.

Use `FINDING` for a proved semantic error in the promised result or its use. Bound `CLEAN` to the states and consumers inspected. Use `LEAVE ALONE` when the distinction is preserved or the contract explicitly permits equivalence. Use `INSUFFICIENT EVIDENCE` when reachability or the required meaning is unknown.

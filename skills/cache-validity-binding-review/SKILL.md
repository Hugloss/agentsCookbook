---
name: cache-validity-binding-review
description: Finds lookups that return an intact cached result for changed semantic inputs after key, invalidation and read-time checks.
license: MIT
---

# Cache Validity Binding Review

Standalone, read-only cache correctness review.

## INVARIANT

> **A cached result is reusable only when its key and validity checks bind every semantic input that could change that result.**

## HUNT

Hunt for caches missing:
- source or repository identity;
- generation/revision;
- task/query parameters;
- policy, visibility, admission, or configuration;
- schema, producer, tool, or mode identity when semantically relevant;
- invalidation for durable state changes.

## PROVE

Hold the stored entry intact. Change one semantic input to the computation, trace the key, invalidation and read-time checks, and show a reachable hit returning a result valid only for the old input. A field missing from the key is not sufficient proof when another existing guard prevents that reuse.

## DO NOT REPORT

Do not report unkeyed timing, counters, or other performance-only diagnostics. Do not require irrelevant environment values in a semantic cache key.

Changed payload bytes accepted under their old digest belong to `evidence-integrity-revalidation-review`. A receipt that authorizes reuse in the wrong context even when handed directly to the consumer belongs to `evidence-provenance-binding-review`. A cache serving as transport for that receipt does not establish a separate lookup defect.

## PREFER

Keep caches derived and disposable. Bind the missing semantic input or invalidate at the existing owner when it changes.

## OUTPUT

Return `# Cache Validity Binding Review` with cache owner, key fields, omitted semantic dimension, stale-hit path, consequence, corrected binding, verification.

Use `FINDING` for a proved stale reuse path, or `LEAVE ALONE` when the existing validity/invalidation owner prevents it. `CLEAN` requires tracing the named cache's relevant mutation and read paths; unknown invalidation behavior is `INSUFFICIENT EVIDENCE`.

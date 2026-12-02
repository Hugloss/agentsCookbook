---
name: repository-improvement-scout
description: Scouts a repository for evidence-backed investigation leads and suggests what to inspect next before proposing fixes.
license: MIT
---

# Repository Improvement Scout

Standalone, read-only repository discovery skill for deciding what is worth investigating next.

## INVARIANT

> **Do not start with a fix. Start with a repository signal strong enough to justify a bounded investigation, and do not turn a partial search into a repository-wide no-finding claim.**

## HUNT

Trace important production, test, build, and recovery paths and hunt for signals such as:
- the same decision, state, lookup, parse, or traversal appearing in several owners;
- old and new architecture paths coexisting;
- unclear ownership of durable state, resources, retries, failure handling, or lifecycle;
- repeated defensive guards that may indicate a weak upstream model or contract;
- the authoritative owner of the same semantic truth changing across callers, outer workflows, entrypoints, lifecycle phases, fixtures, or duplicate producers;
- slow or complex tests that appear to expose production coupling or repeated work;
- hidden side effects, broad dependency surfaces, or long forwarding chains;
- async work, callbacks, retries, recovery, or cleanup whose ownership is hard to explain;
- code that repeatedly reconstructs information already resolved earlier in the path;
- cleanup, compatibility, or fallback code whose current callers are unclear.

Search broadly enough to find patterns, then follow at least one real path before promoting a signal into an investigation lead.

## PROVE

For every investigation lead, provide:
- **Observed signal** — what in the repository triggered attention;
- **Reachable path** — where that code participates in real production/test behavior;
- **Why it may matter** — correctness, reliability, performance, testability, or unnecessary complexity;
- **Evidence already seen** — concrete files, symbols, call paths, tests, or runtime behavior;
- **Next question** — the smallest question that would confirm or dismiss the concern;
- **Where to inspect next** — exact files, callers, state owners, tests, or transitions;
- **Disconfirmation check** — evidence that would show the suspected issue is actually intentional or safe;
- **Next skill** — `codebase-finding-derivation` or the narrow specialist that should prove the issue if the lead survives.

When the signal is that several reachable paths independently establish or select what consumers accept as the same semantic truth, route it to `single-source-of-truth-review`. This includes duplicate materialization/repair paths and context-dependent execution authority; repetition alone is still not a finding.

Also record the **inspection boundary** used for this scouting pass and any material areas that were skipped, truncated, unavailable, or intentionally out of scope.

A lead needs enough evidence to justify the next inspection. Suggest the specialist directly when the observation identifies one. If the request already supplies an architecture hotspot and asks which competing invariant fits, `architecture-risk-triage` owns that choice.

## DO NOT REPORT

Do not call these things findings by themselves:
- large files or long functions;
- TODO/FIXME comments;
- grep similarity;
- many dependencies or imports;
- old-looking names;
- theoretical races without a reachable ordering;
- code that merely differs from your preferred design;
- speculative rewrites with no repository signal.

Do not produce a generic refactor wishlist or fixed Top N list. Do not claim repository-wide absence of further leads from a bounded or incomplete search.

## PREFER

Prefer a small number of high-signal investigation leads over broad commentary. Order them by likely material impact and current evidence strength.

The preferred sequence is:

```text
repository signal
-> bounded investigation lead
-> codebase-finding-derivation or narrow specialist
-> proven finding
-> smallest corrective change
```

Stop when the evidence says `LEAVE ALONE`.

## OUTPUT

Return `# Repository Improvement Scout`.

For each lead include:
- `Signal`
- `Why worth investigating`
- `Evidence seen`
- `Inspect next`
- `Question to prove or dismiss`
- `Disconfirmation check`
- `Suggested next skill`

End with:
- `## Inspection Boundary` — scope inspected plus skipped/unavailable areas;
- `## Leave Alone` — suspicious-looking areas inspected and coherently explained;
- `## No Further Leads In Inspected Scope` only when that declared bounded scope was completed.

If the intended search scope was not completed, say `INSUFFICIENT EVIDENCE` instead of making a no-further-leads claim.

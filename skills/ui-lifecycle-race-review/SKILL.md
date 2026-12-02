---
name: ui-lifecycle-race-review
description: Finds delayed UI effects that act after a view or interaction ends or a DOM target is reused.
license: MIT
---

# UI Lifecycle Race Review

Standalone, read-only frontend lifecycle/timing review.

## INVARIANT

> **Delayed effects on a view, interaction or DOM target must remain bound to the generation entitled to receive them.**

## HUNT

Hunt for:
- effects and cleanup;
- setTimeout/setInterval, RAF, microtasks;
- ResizeObserver/MutationObserver;
- focus, scroll, measurement, refs;
- debounce/throttle, transitions, Suspense/concurrent rendering;
- navigation or selection replacement while callbacks are queued.

## PROVE

Trace the view, interaction or DOM target that schedules the work, the event that revokes its generation, and the callback's final effect. A mounted grid can reuse a row for a different selection before a queued focus callback runs. Inspect the framework's scheduling and cleanup contract, captured versus current refs, and cancellation or identity checks at the effect.

Show a supported replacement trigger and an observable wrong effect. A queued callback that is harmless, targets a still-valid independent owner, or is rejected before mutation is a safe control, not a race finding.

## DO NOT REPORT

Do not report timers merely because they exist. If an old request can overwrite a shared store after a newer request while the same view remains mounted, `stale-work-race-review` owns the operation ordering. If the only consequence is a leaked subscription with no wrong late UI effect, `resource-lifetime-review` owns the release path.

## PREFER

Cancel scheduled work or validate exact view, route, selection, interaction, and DOM target identity before effects.

## OUTPUT

Return `# UI Lifecycle Race Review` with inspected scheduling/cleanup paths, proved lifecycle races, unresolved leads, safe guards, and deterministic tests. Include scheduled work, owner identity, replacement event, late effect, and fix; separate source reasoning from executed reproduction.

Use `FINDING` for a demonstrated wrong late effect; `CLEAN` requires all material scheduling, replacement, and effect paths in the declared scope to be inspected. Use `LEAVE ALONE` for a positively safe suspected callback, or `INSUFFICIENT EVIDENCE` when its lifecycle/framework contract is missing and no violation is established.

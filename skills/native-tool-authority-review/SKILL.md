---
name: native-tool-authority-review
description: Finds repository code that redecides executable selection, configuration, or behavior already owned by a native tool.
license: MIT
---

# Native Tool Authority Review

Standalone, read-only review of one repository-to-tool decision.

## INVARIANT

> **Once the selected platform, tool or project environment owns a decision, repository callers should delegate to that owner or transport its result.**

## HUNT

Trace a real launch from its caller through repository configuration, wrappers and process creation to the effective tool. Identify the decision at issue and who already owns it. For example, the platform may provide the runtime, the repository may select its package manager, and a locked project environment may select the package-local executable.

Look for a second decision along that path:

- A caller must redeclare an already-selected executable, model, provider or profile, or resolves it again from the ambient environment.
- A helper mirrors native settings or writable state, derives a native fact from adjacent metadata, or substitutes another command's result after a native failure.
- A repository layer rebuilds the tool's install, version, retry, cache, health or lifecycle rules. A preflight may block a supported package-manager operation by reconstructing its receipts before the manager gets to decide.

## PROVE

1. Establish the native decision from the effective tool version, configuration precedence, repository selection and applicable source or primary documentation. Identify any explicit override the caller requested.
2. Trace the same decision to a repository resolver, declaration, preflight or fallback. Show who uses that second answer and what it can wrongly select, reject, or force a caller to repeat.
3. Check what the repository owns independently. Demonstrate that delegating this decision preserves each required policy, isolation and reporting obligation. Identify a regression or control that distinguishes delegation from the duplicate decision.

For example, if the project environment selects its test runner, a launcher that independently requires a globally installed runner can reject a supported setup. Compare that path with a launcher that binds the working directory and lets the project environment resolve the runner.

## DO NOT REPORT

Preserve repository-owned workload settings, sandbox and credential boundaries, cancellation or resource limits, publication checks, evidence capture, and supported protocol adapters. Explicitly declaring a genuinely added capability or requested override can be required. Multiple applicable authorities with unresolved precedence need further evidence.

A helper that only forwards an invocation raises a `call-chain-collapse-review` question. A workflow that quietly introduces an external action raises a `hidden-side-effect-review` question. A native-authority finding requires an existing native decision that the repository duplicates.

## PREFER

Pass the resolved choice through, or call the existing tool and preserve its result. Delete the extra resolver, compulsory declaration, shadow model or receipt check that made the second decision. Keep any wrapper that owns another required guarantee. For example, a launcher can enforce its timeout and capture the tool's exit status while leaving profile selection to the native host.

## OUTPUT

Return `# Native Tool Authority Review` with the inspected launches and callers, owner and evidence for each disputed decision, repository duplication and consequence, justified boundaries, smallest correction and focused verification. Identify unresolved paths or version assumptions.

End with one bounded result:

- `FINDING` — a traced repository layer duplicates or requires redeclaration of a decision already established by the native authority, with a demonstrated caller consequence.
- `CLEAN` — all native and repository decisions in the declared launch scope were traced and ownership was preserved.
- `LEAVE ALONE` — the suspected layer transports an existing result or enforces a distinct established obligation.
- `INSUFFICIENT EVIDENCE` — no duplication is proved and missing native semantics, caller behavior or repository policy prevents a decision.

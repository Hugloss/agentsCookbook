---
name: extension-point-review
description: Find avoidable edits to shared code when adding a type, format, or plugin through an existing extension point.
license: MIT
---

# Extension Point Review

Review one concrete extension request. Work read-only unless the caller also asks for a change.

## INVARIANT

An extension that fits an existing contract should work through that contract without teaching shared callers its name.

## HUNT

Choose the requested variant and the closest working example. Establish what the system promises to accept from documentation, registrations, tests and a real caller. Identify what the new variant changes and which guarantees stay fixed.

Trace registration to the observable result. Inspect the paths that matter for this request, including validation, dispatch, output, retries and cleanup where applicable. Mark each required edit as variant behavior, shared code, generated output or an independent decision such as permission to publish.

## PROVE

1. Hold the input shape and required behavior fixed. Follow a second valid registration that reuses the working handler under a different name. Use an existing example, a permitted isolated test, or a decisive source trace. State which evidence you have.
2. Locate the first shared branch that still needs a name-specific edit. Show the otherwise valid value or operation that fails, changes meaning or never reaches its handler. Identify which existing contract could supply the missing behavior.
3. Check an unknown or disallowed registration. It must still be rejected where required. If the requested type needs new semantics, identify the first missing capability and separate that necessary work from any repeated edits after it is provided.

For example, two export formats may share a streaming writer. If the dispatcher buffers the second format because it recognizes only the first format's name, demonstrate the lost streaming behavior. A separate approval to export sensitive fields remains an independent decision.

## DO NOT REPORT

File counts, switch statements and registration lists alone prove nothing. Preserve distinct user interfaces, wire formats, migrations, trust boundaries and deliberate closed sets. A new matching interaction may genuinely need a new representation for pairs. An optional registry cannot establish a promise that every consumer supports every variant.

## PREFER

Use the existing handler or declared capability at the failing decision. Move only the behavior that varies. Show which edits the next comparable addition would avoid and which independent checks remain. Avoid a new plugin framework for a single hypothetical requirement.

## OUTPUT

Give the requested extension, working control, inspected path, first avoidable edit, observable consequence, smallest correction and regression check. Separate executed checks from inferred behavior. State any gaps and finish with one verdict.

- `FINDING` when a supported extension requires a proved redundant edit in shared code. Preserve remaining uncertainties.
- `CLEAN` when the declared paths and controls were fully traced and registration suffices within that scope.
- `LEAVE ALONE` when evidence justifies the suspected extra edit as an independent obligation.
- `INSUFFICIENT EVIDENCE` when the contract or a decisive path is missing and no defect is established.

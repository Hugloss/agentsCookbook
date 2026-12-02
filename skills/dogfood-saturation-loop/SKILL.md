---
name: dogfood-saturation-loop
description: Decides whether a repaired candidate can close from fresh, complete probes and the required validation on what will ship.
license: MIT
---

# Dogfood Saturation Loop

Use this skill when deciding whether to continue a repair campaign or close it. It can start with the candidate and repository evidence directly. A prior campaign report is optional.

## INVARIANT

> **Closure requires a complete fresh pass with no qualifying defect on the current repair surface, and successful required validation for the shipping candidate.**

## HUNT

Inspect the last repair, directly affected interfaces, unresolved defects, probe results and final validation. Look for an untested interaction, a changed candidate identified only by a branch name, or a passing regression presented as the whole dogfood pass.

## PROVE

1. **Establish scope and authority.** Use the authoritative base and owning contracts to establish the minimum repair surface and independently required final checks. Include known directly affected interfaces before substantive discovery. Add interactions when evidence shows they are affected. Preserve that scope when a defect appears. A candidate change to its own qualification policy needs independent admission against the previous authority.
2. **Identify what was exercised.** Bind the evidence to the exact candidate bytes, representation and material execution context. Include behavior-changing uncommitted or generated inputs. To reuse a source probe for a shipping artifact, trace the artifact to that source and verify that packaging preserves the inputs and behavior the probe exercised. For example, a build receipt identifies the source revision, but an importer may depend on a template omitted from the package. Run the affected probe on the artifact when equivalence is unproved. Reassess affected evidence if the candidate or governing base changes.
3. **Account for fresh probes.** Establish the required probes from the changed behavior before running them. Include a relevant new interaction or failure case beyond replaying known regressions. Use an existing pass when it meets these conditions for the current candidate. Run the missing probes. If new evidence expands scope, keep applicable results and complete the additions. Give a new candidate a fresh pass, reusing individual observations only where inspected dependencies or provenance prove equivalence.
4. **Account for defects.** A qualifying defect needs a reproduced in-scope contract violation, its consequence and disconfirmation evidence. A lead can require investigation while its verdict remains open. Record each proved defect and its actual repair owner. If work can continue, return `CONTINUE_DOGFOOD` with that work identified. `adversarial-repair-campaign` owns how to repair and challenge the next candidate.
5. **Account for final validation.** Record `NO_QUALIFYING_DEFECT` only after every required fresh probe completed and there are no unresolved in-scope defects. Run any outstanding required check that can proceed and verify the results for the shipping candidate. An explicit repository contract requiring no further checks is sufficient. Unknown authority, a skipped check or a failed check leaves closure unproved.

## DO NOT REPORT

One defect followed by a complete fresh pass can suffice. A focused regression by itself cannot. An incidental out-of-scope issue can be recorded separately unless it prevents required validation. A repair can span repositories when the semantic owner is upstream. Branch count, elapsed time and number of repairs do not establish saturation.

## PREFER

Use the smallest missing piece of evidence that would change the closure decision. If a probe or final check reproduces an in-scope defect, reopen the repair surface. After repair, bind the new candidate and reassess freshness and validation. If required validation fails for an unrelated reason, preserve its actual result and the unresolved shipping decision.

## OUTPUT

Return `# Dogfood Saturation Loop` with authoritative base, minimum scope and expansions, candidate and shipping identity, qualified defects and owners, focused results, declared fresh probes and their outcomes, final qualification authority/results, and unresolved evidence. Preserve observed `PASS`, `FAIL`, `INCOMPLETE` and `NO_QUALIFYING_DEFECT` accurately.

End with exactly one:

- `SATURATED` — the complete fresh pass and all required final validation qualify this shipping candidate.
- `CONTINUE_DOGFOOD` — in-scope investigation, repair, fresh probing or required final validation remains and can proceed.
- `BLOCKED_INCOMPLETE` — an unavailable candidate, missing authority, external dependency or unresolved required check prevents further in-scope work or qualification. A failed check that exposes a locally repairable defect returns `CONTINUE_DOGFOOD`.

---
name: validation-gap-finder
description: Maps change-specific acceptance obligations to decisive checks and audits which required checks actually ran.
license: MIT
---

# Validation Gap Finder

Standalone, read-only validation design for plans, changes, or implementation evidence.

## INVARIANT

> **Completion must be observable; the minimum validation set must cover the behavior obligations established by the user request and repository-owned contracts.**

## HUNT

Hunt for:
- vague `tests pass` claims;
- validation scope chosen only from the checks that already pass;
- missing checks for relevant failures, retries or recovery;
- obligations mapped to a check for a different behavior or candidate;
- acceptance criteria with no binary outcome;
- skipped checks described as success.

## PROVE

Establish the behavior obligations from the user request, repository contracts, and authoritative acceptance/qualification policy before selecting checks. If the candidate changes a governing acceptance/qualification policy, keep deriving obligations from the previous authority until that policy mutation is independently admitted. Map each required invariant or user-visible behavior to the smallest decisive check. Mark commands, paths, or obligations as assumptions until verified.

For a result consumed by an agent, compare cases the caller must tell apart in the actual response. For example, check a successful empty result beside an unavailable observation. Reuse one check for shared output unless another layer can change its meaning.

For a navigation claim, start from the intended entry point with the question and no answer hints. Check whether the reader can identify the responsible definition and a test that exercises it. A link checker can pass while a guide points to the wrong owner. A walkthrough may suffice. Avoid tests that only match prose.

## DO NOT REPORT

A decisive rollback test omitted from the acceptance plan or skipped on the candidate leaves a validation gap. If all selected tests can run and pass a plausible broken implementation, `coverage-design-review` owns the assertion or test-design defect. Record that limitation against the obligation and use a stronger check where one exists. A check at another test level can satisfy the obligation. Keep proposed, skipped and executed results distinct.

## PREFER

Use the smallest decisive check for each obligation. A walkthrough can verify a visible interaction. Check the stored value if the display can hide an incorrect result. Require load, rollback or recovery checks only when justified by the supported use or an explicit requirement. Do not drop obligations after observing failures.

## BUILD REVIEW MODE

When input starts with `BUILD REVIEW MODE`, audit the validation actually supplied against the pre-established behavior obligations: what ran, what failed or was skipped, what behavior it proves, and what decisive checks are still missing. Never convert proposed, skipped, unavailable, or incomplete checks into claimed evidence.

Return `# Build Validation Review` with validation obligations, blocking findings, non-blocking findings, missing validation/evidence, concrete checks/fixes, and remaining risk. Use `None` only when every required obligation in scope has decisive evidence.

## OUTPUT

Otherwise return `# Validation Design Report` with authoritative behavior obligations, verdict, applicable checks and pass conditions, evidence gaps and concrete fixes.

Call the design complete only when each in-scope obligation has a decisive check and observable pass condition. An established obligation with no such check is a gap. An unavailable governing contract or test body leaves the relevant judgment `INSUFFICIENT EVIDENCE`. Preserve any proved gaps alongside it.

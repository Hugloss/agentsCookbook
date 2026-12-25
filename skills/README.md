# Skill Catalog

The repository keeps skills deliberately small and sharp. One skill should own one narrow review or discovery question with one hard invariant. Specialist review skills should hunt one failure class.

When two skills look applicable, jump to the cases for [planning and handoff](#discovery-planning-and-handoff), [tests and verification](#tests-and-verification), [semantic ownership and execution](#semantic-ownership-and-execution), [evidence and visibility](#evidence-identity-and-visibility), or [qualification and repair](#qualification-and-repair).

## Skill doctrine

Every skill should:
- trace real production or test paths rather than grep patterns alone;
- prove the defect before reporting it;
- name the main false positives;
- prefer deletion, consolidation, and stronger boundaries over new layers;
- protect coherent owners that do not need refactoring;
- avoid fixed finding quotas.

A strong finding normally removes a path, decision, representation, traversal, branch, wrapper, synchronization mechanism, or source of ambiguity.

The [five-question finding calibration](codebase-finding-derivation/SKILL.md#five-questions-for-evidence-calibration)
summarizes source grounding, scoped ownership, contract proof, disconfirmation
and bounded verdicts. Use it where helpful, without a fixed question order or
another compulsory PR check. The `fact-grounding-auditor` checks existing claims;
`single-source-of-truth-review` requires two accepted authorities for its specific
split-authority finding. Unsupported reconstruction or weakened evidence can
violate another contract even with one producer. Use the narrowest proven owner,
including coordinated upstream/consumer repair when needed. Source or structural
checks establish their inspected properties; reviewer accuracy needs observed
behavioral evidence.

## Skill authoring

- `skill-contract-review` — Review skill selection, proof and verdicts. Check both owners when a finding moves or skills split or merge.

## Educational questions

- `learning-question-authoring` — Draft or revise a learner question, derive its key from the visible task and explain why the answer follows.
- `question-answer-cue-review` — Check existing choice items for shortcuts that reveal a scored response without requiring the intended knowledge.

## Change review

- `source-change-review` — Review source changes against applicable requirements and directly affected supported behavior.
- `test-removal-review` — Review deleted, disabled, or weakened tests against active requirements and replacement evidence.

## Planning and evidence

- `milestone-authoring` — Decompose agreed work into independently closable milestones with observable acceptance and bounded verification.
- `linear-backlog-consolidation` — Create, resize and consolidate Linear and GitHub tasks that can close independently while preserving acceptance, blockers and issue budgets.

- `plan-gap-scout` — Find required work with no covering action, including missed callers, migrations and cleanup.
- `alternative-route-challenge` — Challenge a plan with a genuinely different evidence-backed route.
- `validation-gap-finder` — Map acceptance obligations to decisive checks and account for which checks ran on the candidate.
- `coverage-design-review` — Find a realistic behavior violation the existing or proposed tests would pass.
- `implementation-dry-run` — Replay the stated steps for unmet prerequisites, broken order or material decisions left open.
- `fact-grounding-auditor` — Verify repo-specific claims and uncertainty.
- `repository-improvement-scout` — Find evidence-backed repository signals worth investigating next.
- `codebase-finding-derivation` — Turn inspected code paths into defensible evidence-backed findings.
- `plan-contract-guard` — Check whether the final handoff faithfully conveys scope, decisions, acceptance evidence and outstanding work.
- `red-team-leftover-gate` — Find a reachable scenario that defeats the claimed outcome even when the stated work succeeds.
- `code-performance-optimization-audit` — Find material runtime scaling and repeated-work cost.

## Concurrency

- `stale-work-race-review` — Find an older operation that can still commit after a newer operation supersedes it.
- `ui-lifecycle-race-review` — Find delayed UI work that outlives its view or interaction.
- `shared-state-ownership-review` — Find race or synchronization reasoning that misclassifies whether mutable state is actually shared.

## Execution integrity

- `kafka-delivery-safety-review` — Prove Kafka fetch-to-ack delivery safety across long processing, rebalances, replay, and protected effects.
- `atomic-operation-review` — Find logical operations that can expose partial externally visible state.
- `retry-idempotency-review` — Find replay/retry paths that can repeat one-shot effects.
- `resource-lifetime-review` — Find resources that leak, close too early, or outlive their owner.
- `failure-contract-review` — Find failure meaning or recovery contracts that diverge across layers.
- `requirements-lifecycle-closure-review` — Find stateful/effectful requirements that leave partial failure, races, teardown, crash, unresolved, or recovery semantics open.
- `dogfood-saturation-loop` — Decide whether fresh probes and independently required final validation qualify the candidate being shipped.
- `adversarial-repair-campaign` — Repair a reproduced defect at its owner and probe the changed candidate for interacting failures.
- `python-static-analysis-repair` — Repair repository-configured Python lint/type errors while protecting behavior before semantic changes.

## Data handling

- `sensitive-data-masking` — Produce policy-safe shareable evidence by detecting broadly, classifying against a disclosure boundary, masking sensitive subjects consistently, and proving both disclosure closure and diagnostic preservation.

## Evidence integrity

- `semantic-identity-invariance-review` — Find authoritative identities that change on semantic no-ops or ignore semantic changes they claim to cover.
- `evidence-projection-preservation-review` — Find admitted evidence silently erased or hidden by downstream projections.
- `completeness-accounting-review` — Find completion or success claims whose expected units and recorded outcomes do not reconcile.
- `bounded-authority-monotonicity-review` — Find authority that oscillates when only retrieval or presentation bounds change.
- `cache-validity-binding-review` — Find an intact cached result returned after an input affecting the computation changed.
- `persistence-roundtrip-convergence-review` — Find persisted state that changes semantics or identity across save/reopen/decode.
- `evidence-provenance-binding-review` — Find reusable evidence whose identity omits provenance required for safe interpretation.
- `unknown-state-collapse-review` — Find unknown, missing, incomplete, stale, or invalid state collapsed into ordinary values.
- `cross-surface-convergence-review` — Find semantic or authority divergence across equivalent API, CLI, MCP, compact, report, or persistence surfaces.
- `semantic-noninterference-review` — Find conclusions changed by evidence outside their declared semantic dependency or proof scope.
- `evidence-visibility-enforcement-review` — Find denied or hidden evidence leaking into selection, authority, diagnostics, caches, or public output.
- `explicit-target-resolution-review` — Find a uniquely resolved request target displaced during selection by a weaker candidate.
- `roundtrip-capacity-contract-review` — Find valid payloads that cannot traverse documented downstream or round-trip paths because layer bounds disagree.
- `evidence-integrity-revalidation-review` — Find reusable evidence identities trusted without recomputing them from current content.
- `identifier-scope-uniqueness-review` — Find identifiers used as identity outside the scope where uniqueness is guaranteed.
- `negative-evidence-admissibility-review` — Find absence claims treated as evidence without complete non-truncated observation scope.
- `orthogonal-state-axis-review` — Find independent semantic dimensions collapsed into one status, enum, or flag.
- `stable-observation-snapshot-review` — Find necessary component reads from incompatible revisions presented as a single snapshot.
- `static-evidence-overclaim-review` — Find static analyzers claiming exact facts beyond what their resolution model proves.
- `path-scope-confinement-review` — Find path normalization, mapping, symlink, or locator logic that can escape its declared authority root.

## Semantic authority

- `authority-escalation-review` — Find downstream decisions that grant ownership, completeness or permission beyond what their input proves.
- `semantic-redecision-review` — Find the same semantic answer being independently decided twice.
- `known-good-contract-reconstruction` — Recover behavioral contracts from verified historical revisions and design durable fixes instead of restoring incidental code.
- `canonical-consumer-contract-review` — Find consumers that silently break when a canonical owner legitimately refines its result classifications.
- `single-source-of-truth-review` — Find one semantic truth whose authoritative owner changes across paths, callers, phases, or producers.
- `durable-commit-path-review` — Find one durable transition committing through multiple paths.
- `resolved-fact-regression-review` — Find downstream code falling back from resolved facts to raw inputs.
- `state-authority-review` — Find competing representations acting as truth.
- `invalid-state-model-review` — Find impossible domain/lifecycle states that remain representable.
- `correlation-causation-boundary-review` — Find correlation promoted into causation, incident identity, responsibility, or remediation authority.
- `hidden-authority-cucumber-attack` — Expose named/legacy exceptions acting as authority without a current semantic owner.
- `source-transport-contamination-review` — Find repair/evidence artifacts accidentally admitted as canonical source, package or qualification inputs.

## Qualification integrity

- `empirical-benchmark-campaign` — Execute and resume frozen empirical benchmark campaigns through shared preflight, immutable receipts, and qualified interpretation.
- `aggregate-hard-failure-masking-review` — Find hard contract violations hidden by aggregate scores or unrelated positive measurements.
- `measurement-comparability-review` — Find deltas or rankings computed across incompatible measurement conditions.
- `evidence-readiness-review` — Find a pass based on empty, ineligible or incomplete evidence under an established qualification rule.
- `proxy-gate-authority-review` — Find hard qualification gates whose veto is a heuristic proxy rather than the semantic contract they claim to prove.
- `baseline-self-authorization-review` — Find changes that weaken their own governing baseline or policy and then validate against that candidate state.
- `current-measurement-authority-review` — Find historical baselines or snapshots reused as if they measured current state.
- `improvement-claim-remeasurement-review` — Check whether a claimed gain lacks a required before or after measurement or contradicts comparable observations.

## Structural simplicity

- `extension-point-review` — Trace a new type or plugin to find shared code that still requires a name-specific edit.
- `single-observation-review` — Find an operation reacquiring input already available at the required scope and freshness.
- `call-chain-collapse-review` — Find forwarding layers that add no meaningful guarantee.
- `native-tool-authority-review` — Find repository layers that recreate semantics already owned by native tools.
- `entrypoint-authority-review` — Find one conceptual operator action whose launch defaults or configuration semantics have multiple owners.
- `alternate-path-removal-review` — Find obsolete architecture paths beside a canonical one.
- `hidden-side-effect-review` — Find externally visible effects hidden behind misleading boundaries.
- `dependency-surface-review` — Find APIs and contexts that expose far more state than behavior needs.

## Integration test construction

- `pytest-hybrid-service-fixtures` — Build equivalent pytest service fixtures for local containers, external endpoints, and mixed environments.
- `event-driven-test-verification` — Build or review a bounded, operation-correlated integration observer that can see completion from the trigger onward.

## Test-derived architecture

- `test-work-amplification-review` — Find a test choosing a broader workload or more invocations than its assertion needs.
- `repeated-test-setup-review` — Find expensive architecture construction repeated across tests.
- `test-isolation-boundary-review` — Find local behavior forced to depend on unrelated effects.
- `test-orchestration-complexity-review` — Find a production workflow that forces test callers to coordinate otherwise relevant collaborators.
- `deterministic-causality-test-review` — Find test outcomes that depend on guessed scheduling or an uncontrolled transition.
- `test-state-contamination-review` — Find hidden mutable state leaking between tests.
- `test-contract-coupling-review` — Find tests freezing private choreography instead of contracts.
- `verification-locality-review` — Find generic-ranked verification displacing stronger target-bound or reference-backed verification.

## Discovery

- `hardcoded-config-scout` — Trace operational literals to find unsupported or ignored configuration overrides.
- `architecture-risk-triage` — Identify the specialist whose proof distinguishes the competing explanations for a localized hotspot.

## Overlap boundaries

Choose the skill whose evidence would settle the question. When several skills see the same cause, record one finding, its consequences and the correction at its owner. Keep independently proved defects and unresolved scope visible.

### Discovery, planning and handoff

- **Milestone authoring.** Use `milestone-authoring` to decompose agreed work into small, independently acceptable outcomes without choosing a tracker or runtime. Use `linear-backlog-consolidation` for persistent tracker scope, transfer and capacity; `plan-gap-scout` and `implementation-dry-run` own deeper completeness and sequence reviews.
- **Tracker tasks.** Use `linear-backlog-consolidation` to scope new Linear or GitHub issues, separate follow-ups or transfer work without losing ownership or acceptance. `alternative-route-challenge` evaluates a different implementation approach. `plan-gap-scout` checks missing actions within a plan and `plan-contract-guard` checks the final handoff.

- **Starting evidence.** For an open-ended search, `repository-improvement-scout` returns leads and a next inspection. For a localized architecture hotspot with competing explanations, `architecture-risk-triage` selects the specialist. Use `codebase-finding-derivation` to decide if an investigated signal proves a defect, or `fact-grounding-auditor` to verify an existing repository claim.
- **Missing work or broken order.** A required deliverable or caller migration with no covering action goes to `plan-gap-scout`. When the diff proves that a missed caller now behaves incorrectly, `source-change-review` owns that finding. Cite its consequence in the build work map. A migration listed after the step that needs it goes to `implementation-dry-run`. If an effectful specification itself permits conflicting outcomes after a partial failure, use `requirements-lifecycle-closure-review`.
- **Challenging a plan.** Use `alternative-route-challenge` for a materially different design supported by repository evidence. Use `red-team-leftover-gate` for a reachable scenario that defeats the proposed outcome even if the steps succeed. Use `plan-contract-guard` when the final handoff omits a settled decision or misstates what is complete.
- **Changed source and tests.** `source-change-review` checks the source delta against affected requirements. `test-removal-review` checks whether a test delta loses required failure detection. Use the same revisions, check replacement protection and establish each conclusion independently. A surviving replacement can catch a real source regression. If a patch both introduces a regression and removes its detection, link both consequences to one finding.
- **Historical evidence.** `known-good-contract-reconstruction` uses verified historical behavior to recover a contract and design a repair. An allowed change to one owner's result that breaks a current consumer goes to `canonical-consumer-contract-review`. A test that freezes the old implementation goes to `test-contract-coupling-review`.
- **Skill definitions.** `skill-contract-review` reviews selection, proof and scope when authoring skills. The domain specialist owns findings about the target code.
- **Educational questions.** Use `learning-question-authoring` to produce a draft or repair an ambiguous item. Use `question-answer-cue-review` to establish whether a learner can guess a scored response from its presentation. An item can have one correct answer and still give it away.

### Tests and verification

- **Acceptance or detection.** `validation-gap-finder` owns the missing acceptance check, including a decisive check skipped on the candidate. `coverage-design-review` owns a plausible broken behavior that passes the inspected tests even if they all run. `verification-locality-review` owns the choice of a weaker verifier when stronger target-bound evidence already exists. `test-contract-coupling-review` owns tests that reject a valid implementation because private choreography changed.
- **Where the work multiplies.** If the test chooses thousands of items to assert one, use `test-work-amplification-review`. If several tests rebuild safely reusable infrastructure, use `repeated-test-setup-review`. If even a representative production request issues an N+1 query, use `code-performance-optimization-audit`. A trace can establish excess work. Quantified savings require measurements.
- **Why setup is complex.** Pure logic that forces an unrelated database read belongs to `test-isolation-boundary-review`. A caller that must coordinate several necessary production collaborators belongs to `test-orchestration-complexity-review`. Mutable state leaking into the next test belongs to `test-state-contamination-review`.
- **Integration timing.** `pytest-hybrid-service-fixtures` owns provisioning, readiness and cleanup across local and external services. `event-driven-test-verification` owns constructing or reviewing the per-operation completion observer, including a late subscription or missing correlation. `deterministic-causality-test-review` owns a test that guesses when a transition ran. A bounded poll tied to the operation can be a valid observer.

### Semantic ownership and execution

- **Adding a variant.** Use `extension-point-review` when a new registration within an existing contract still requires edits in shared callers. Use `canonical-consumer-contract-review` for lost behavior after a refinement of an existing result, or `semantic-redecision-review` for the same decision made twice within one operation.
- **Who decides.** `single-source-of-truth-review` needs two independently accepted authorities. Within one authority chain, a consumer that ignores an available resolved result and goes back to raw inputs belongs to `resolved-fact-regression-review`. Repeated interpretation within that chain belongs to `semantic-redecision-review`. A consumer that loses required behavior on a legitimate refinement of the sole owner's result belongs to `canonical-consumer-contract-review`. All four support `FINDING`, bounded `CLEAN`, justified `LEAVE ALONE` and `INSUFFICIENT EVIDENCE`.
- **State and identity.** `state-authority-review` needs competing representations driving decisions about one state. `orthogonal-state-axis-review` identifies a *legal* combination the model loses. `invalid-state-model-review` identifies an *impossible* combination the model admits. `semantic-identity-invariance-review` checks that an identity changes exactly with the semantics it claims to cover. `identifier-scope-uniqueness-review` checks that an identifier is unique where it is used.
- **Launch and configuration.** A required variation blocked by a fixed operational value goes to `hardcoded-config-scout`. Competing defaults for one operator action go to `entrypoint-authority-review`. A wrapper that independently decides something the selected native tool already owns goes to `native-tool-authority-review`. A wrapper that merely forwards without a guarantee goes to `call-chain-collapse-review`. An unadvertised external action goes to `hidden-side-effect-review`. Unnecessarily broad inputs go to `dependency-surface-review`.
- **Legacy paths.** Use `hidden-authority-cucumber-attack` for an unsupported privilege granted by a historical name or exception. Use `alternate-path-removal-review` when an obsolete implementation remains callable beside the canonical one. Check current consumers and supported compatibility before recommending removal.
- **Operations and lifetimes.** Multiple independent commit paths for one durable transition belong to `durable-commit-path-review`. A partial outcome on one legitimate path belongs to `atomic-operation-review`. Replaying the same operation and repeating its one-shot effect belongs to `retry-idempotency-review`. `failure-contract-review` covers a changed failure meaning or recovery obligation across layers.
- **Concurrency.** If a newer operation invalidates an older write even within the same view, use `stale-work-race-review`. If a view or interaction ends, or a DOM target is reused before a delayed UI effect runs, use `ui-lifecycle-race-review`. A leaked or prematurely closed handle goes to `resource-lifetime-review`. A mistaken assumption that mutable state is shared or local goes to `shared-state-ownership-review`.
- **Kafka delivery.** Use `kafka-delivery-safety-review` when the proof depends on how Kafka fetch, admission, partition acknowledgement, rebalance and recovery compose. Use the corresponding operation or lifetime specialist when its failure is independent of Kafka delivery.

### Evidence, identity and visibility

- **Reading and persistence.** If one operation already has a sufficient artifact and reacquires it, use `single-observation-review`. If *necessary* component reads produce a combination from incompatible revisions, use `stable-observation-snapshot-review`. If saving and reopening one object changes its semantics, use `persistence-roundtrip-convergence-review`. For otherwise valid payloads that cannot traverse a documented path because its size limits disagree, use `roundtrip-capacity-contract-review`.
- **Reusing evidence.** `cache-validity-binding-review` owns an intact cached result returned for changed computation inputs. `evidence-provenance-binding-review` owns an intact receipt accepted for a different source, producer or policy because it omits that context. `evidence-integrity-revalidation-review` owns changed contents accepted under their old identity.
- **Missing information.** Use `completeness-accounting-review` when a completion or success claim omits a unit, counts it twice or conflicts with its recorded outcome. `evidence-projection-preservation-review` follows a required admitted fact lost in projection. `cross-surface-convergence-review` needs equivalent public surfaces that disagree given the same surviving facts. `negative-evidence-admissibility-review` owns an absence claim from a partial inventory. `unknown-state-collapse-review` owns an unknown value recorded as an ordinary one, such as a missing reading stored as zero.
- **What can enter the decision.** A path escaping its authorized root belongs to `path-scope-confinement-review`. A prohibited item influencing a decision belongs to `evidence-visibility-enforcement-review`. A visible but irrelevant item changing the conclusion belongs to `semantic-noninterference-review`. Authority changing when only pagination or a presentation bound varies belongs to `bounded-authority-monotonicity-review`. An incidentally staged repair artifact entering authoritative package or qualification inputs belongs to `source-transport-contamination-review`. Intentionally admitted generated inputs are a safe control.
- **What can be claimed.** A weaker inference displacing a uniquely resolved target belongs to `explicit-target-resolution-review`. The right target later promoted to owner without proof belongs to `authority-escalation-review`. An analyzer itself emitting more certainty than its model supports belongs to `static-evidence-overclaim-review`. Correlation promoted to causation or remediation authority belongs to `correlation-causation-boundary-review`.
- **Sharing evidence.** Use `sensitive-data-masking` to transform supplied material for a declared disclosure policy and preserve permitted diagnostic evidence. Use `evidence-visibility-enforcement-review` to inspect the system decision that exposed denied evidence.

### Qualification and repair

- **What authorizes a pass.** A heuristic veto presented as semantic proof goes to `proxy-gate-authority-review`. A candidate dropping a required population from its own governing rule goes to `baseline-self-authorization-review`. Passing without eligible evidence for that population under the established rule goes to `evidence-readiness-review`. A proved hard failure offset by unrelated points goes to `aggregate-hard-failure-masking-review`.
- **What the measurement establishes.** Yesterday's budget presented as today's observation goes to `current-measurement-authority-review`. A reported delta between two real runs with confounded populations or environments goes to `measurement-comparability-review`. A claimed gain whose stated basis lacks a required baseline or post-change observation, or contradicts comparable measurements, goes to `improvement-claim-remeasurement-review`.
- **Campaign decisions.** `empirical-benchmark-campaign` executes and resumes a frozen experiment. `adversarial-repair-campaign` repairs a reproduced defect at its owner and probes the changed candidate. `dogfood-saturation-loop` decides closure from complete fresh probes and required validation for what will ship. A qualifying existing pass can supply that proof. A passing regression alone leaves the closure decision open.
- **Python analyzer repair.** `python-static-analysis-repair` repairs the configured analyzer set while protecting runtime behavior. Use `coverage-design-review` for a broader detection gap, `native-tool-authority-review` for a shadow tool decision and `static-evidence-overclaim-review` for a certainty claim the analyzer cannot support.

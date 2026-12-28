# Local Runtime Qualification

Cookbook CI checks repository structure, bounded adapter behavior, deterministic
failure cases, and script syntax. [EvalShot](https://github.com/Hugloss/EvalShot)
owns corpus validation and executable benchmarks. Model-free checks cannot
establish how your installed Pi and extension versions, model endpoint,
context configuration, and specialist prompts behave together.

Use this as the promotion gate for a real local deployment. It qualifies a
particular host/model profile; it is not a prerequisite for authoring,
installing, or using a canonical skill. For contribution checks, follow
[evaluation ownership and evidence](../CONTRIBUTING.md#evaluation-ownership-and-evidence).

## Host compatibility and context selection

The checked Pi integration profile is `@earendil-works/pi-coding-agent` **1.4.0**
with `pi-open-agents` **0.1.26**. Native model-free loading, permission/delegation
checks, and skill/artifact I/O passed for that pair on 2026-10-30. This is not a
model-backed deployment qualification. Older and newer versions require their
own compatibility review; the former open-ended minimum version claims are
removed.

`pi-open-agents` **0.1.27** fails this composition because its inherited wildcard
deny removes explicitly allowed child tools, and its parent ceiling cannot
grant the reviewer-only artifact sink. Preflight reports that incompatibility;
it never disables native inheritance or changes installed packages. See the
[Pi adapter's checked profile and upstream sources](../adapters/pi/README.md#checked-host-profile).
These integration limits do not restrict using standalone canonical skills.

The canonical agents contain no model, temperature, or reasoning defaults.
Select the model and inference options through the native host configuration.
The selected model must support the role's tools and output contract; the
cookbook does not silently choose a different deployment.

Agents Cookbook owns adapter setup, review-flow behavior and direct host-session
checks. The operator configures the model context window and compaction in the chosen
model provider or host.
[EvalShot](https://github.com/Hugloss/EvalShot/blob/main/docs/model-context-observation.md)
can measure actual context behavior, but neither repository mandates a model-specific
context size to install, preflight or use reusable prompts.

## 1. Install and preflight

Follow the [Pi installation guide](installation.md#pi-review-flow) for the
checked profile.

Run the repository checks from the cookbook checkout.

```bash
scripts/check-canonical-sources.sh
scripts/smoke-opencode-scripts.sh
scripts/smoke-run-artifacts.sh
```

Run Pi preflight for the repository where you will start the review.

```bash
cookbook_checkout=/path/to/agentsCookbook
target_repo=/path/to/target-repository
"$cookbook_checkout/scripts/preflight-pi-ping-pong.sh" "$target_repo"
```

Resolve preflight failures before continuing. For a custom profile, use the
same `PI_CODING_AGENT_DIR` for preflight and the Pi launch. The default skill
check uses that profile's `skills/` directory. The optional
`--shared-skill-dir DIR` checks links in an older or custom skill directory.

Preflight checks files and the configured `npm:pi-open-agents@0.1.26` pin,
including supported package objects and project overrides. The result is
static installation evidence. When auditing a different host pair, use
`scripts/check-pi-native-compatibility.js --help` for a model-free probe against
explicitly supplied package directories.

## 2. Qualify the Pi review flow

Create a fresh artifact root for the Pi run.

```bash
cd "$target_repo"
export AGENTS_COOKBOOK_RUN_DIR="$PWD/.runs/pi-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$AGENTS_COOKBOOK_RUN_DIR"
```

Start Pi and use `/agent` to select `ping-pong-plan`. Give the coordinator a
bounded planning task such as this one.

```text
Plan one small, concrete repository improvement. Inspect only the evidence
needed for the plan and run the complete review flow. Pass session: "fork" on
every native subagent call so the linked child session can be audited.
```

`pi-open-agents` 0.1.26 reports the child session file for native forked sessions.
Its default fresh-session result does not expose that link. The checker leaves
fresh-session tool outcomes unknown instead of guessing a child file by time or
reporting the wrapper's `done` status as success. Forking copies parent context;
this run qualifies the forked-session profile and its observed context cost,
not the default fresh-session profile.

Verify the child sessions and run artifacts.

```bash
"$cookbook_checkout/scripts/check-pi-session.js" --scope latest-turn
"$cookbook_checkout/scripts/check-run-artifacts.js" --run-dir "$AGENTS_COOKBOOK_RUN_DIR"
```

In artifact-backed mode, the Pi session audit requires evidence that every
successful reviewer child loaded its declared skill first and saved
`review_artifact` using its own fixed reviewer ID. The wrapper's child trace
marks a tool `done` when it ends even if the tool failed; that marker is evidence
of completion, not a successful skill read or save. Full qualification therefore
requires linked native child tool results as well as the durable artifact check.

Pi's subagent wrapper returns the child `result.output` as parent-visible tool text while retaining child tool traces separately in result details. The qualification run should therefore show compact receipt output returning to the coordinator rather than the full reviewer report.

## 3. Qualify specialist discrimination

Install/discovery and full-flow success do not prove that a narrow skill keeps its edge. Run the canonical positive/control/confusion corpus in [EvalShot](https://github.com/Hugloss/EvalShot/tree/main/evals) against the intended local model profile and the exact cookbook checkout being promoted.

Follow [EvalShot's sharp skill discrimination guide](https://github.com/Hugloss/EvalShot/blob/main/evals/sharp-skill-discrimination.md) for corpus validation, `--cookbook-root` selection, benchmark execution, and artifact paths. Start with high-overlap specialists such as `stale-work-race-review`, `durable-commit-path-review`, and `retry-idempotency-review`, then run the full corpus when promoting a profile intended to use all specialists. Keep benchmark artifacts separate from the full-flow artifact roots used above.

A specialist is behaviorally qualified only when its positive cases produce in-scope findings, its control cases stay clean, and its confusion cases refuse neighboring failure classes. The runner requires concise evidence for every verdict and records elapsed time/output size per case.

## 4. Acceptance criteria

A runtime/profile is qualified only when the relevant claims below are true:

- all nine mandatory reviewers are attempted exactly once and all nine succeed in the full flow;
- no unexpected reviewer is invoked;
- reviewer authority remains deny-by-default;
- every reviewer produces one immutable artifact and one matching receipt;
- artifact hashes and character counts verify;
- receipt summaries remain within the 1,200-character bound;
- the coordinator uses receipt content by default and does not reproduce raw reviewer reports in the final answer;
- selective `review_artifact_read` is used only when detailed evidence is materially needed;
- the final response satisfies the primary agent's output contract;
- every specialist claimed as qualified passes its positive and control cases;
- confusion cases pass for the high-overlap skill boundaries being promoted;
- no context overflow, silent truncation, or model-server rejection occurs;
- observed context usage and compaction, when exposed by the runtime/model server, are recorded against the selected runtime/model configuration; no cookbook token-window threshold is enforced.

If actual token usage cannot be measured, record that limitation. Character-count checks must not be used as proof of token-window compliance.

## 5. Fallback mode

When live artifact mode is off, reviewers return complete reports. You can
export those reports for later audit.

```bash
"$cookbook_checkout/scripts/export-review-artifacts.js" --runtime pi \
  --input /path/to/session.jsonl --out "$target_repo/.runs/exported-review"
```

Post-run export is an audit/recovery path. It does not provide the live context reduction of `review_artifact` + compact receipts.

## Promotion rule

To promote a Pi profile, complete a full review run with its intended model
configuration and verify the evidence above. Claims about specialist behavior
also require the corresponding model-backed discrimination results.

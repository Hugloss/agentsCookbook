# AGENTS.md — agentsCookbook

> This **public, portable prompt library** owns the methods and their installation. For a skill edit, read the target skill, its catalog boundary and the [authoring contract](CONTRIBUTING.md#skill-contract). Use the [README](README.md) for user-facing behavior, [architecture](docs/architecture.md) for ownership changes and [security policy](SECURITY.md) for sensitive changes. Reuse context already checked for this task.

## Canonical mission and ownership

**A skill describes how to investigate a narrow question, which evidence proves or disproves it, which false positives to exclude, and what minimal correction to prefer.** Agents are thin permission/output wrappers. Flows compose existing agents and skills. Host adapters install or expose the exact same canonical sources. Prompt text must remain useful without a particular executor or a background artifact store.

| Repository / product | Owns | Cookbook must not recreate |
| --- | --- | --- |
| **agentsCookbook** | Canonical `skills/`, `agents/`, `flows/`, `protocols/`, distribution, prompt installation and thin Pi adapter | Persistent AI platform, executable job scheduler, independent scorer |
| [EvalShot](https://github.com/Hugloss/EvalShot) | Frozen evaluation corpora, independent oracles/graders, model-backed benchmark runs and reports, bounded process execution | The canonical skill wording or runtime agent host |
| [Hashmarks](https://github.com/Hugloss/Hashmarks) | Read-only repository identity, provenance, change/impact and evidence | Reviewer methodologies, code modifications, retry/supervision |
| [OH-Goon](https://github.com/oh-goon/oh-goon) | Declared Run/Step admission, supervised execution, durable Journal and recovery | A second prompt/skill catalog or standalone independent benchmark oracle |
| OpenCode/Pi/model provider | Native tools, process and sandbox authority, context limits, compaction, sessions, identity/auth | The Cookbook must not override these with hidden global requirements |

## Source of truth within this repository

| Area | Role | Never do |
| --- | --- | --- |
| `skills/<name>/SKILL.md` | **Canonical** prompt for one focused investigation/review method, optionally with sibling references/resources | Copy a second live editable skill definition into adapters, agents or evaluation corpus |
| `skills/README.md` | Discovery categories and neighboring skill boundaries | Treat a catalog entry as proof of runtime qualification |
| `agents/` | Thin role, tool authority and report constraints; reviewers deny-by-default | Add arbitrary write/execution/tool permissions to reviewers |
| `flows/` | Optional selection/orchestration of existing agents and skills | Duplicate specialist invariants or require everyone to run one huge workflow |
| `protocols/` | Portable context/evidence/run-artifact interchange guidance | Become a second policy engine or override provider context limits |
| `adapters/pi/` | Narrow host-specific reviewer permissions and artifact compatibility | Drift into a competing source catalog or arbitrary filesystem agent runtime |
| `scripts/` | Local install/removal/dry-run, canonical source checks, compatibility preflight and packaging | Model orchestration, independent scoring or general-purpose command execution |
| `distribution/` | Portable pack metadata/export preparation | Claim packaging implies a published live listing or production deployment |

## Every new or revised skill must pass the proof test

1. **Narrow invariant and owner.** Identify the exact semantic failure class or discovery question. Check `skills/README.md` and neighboring skills before creating a new name; avoid duplicate broad "best practices" mega-skills.
2. **HUNT.** Say what concrete production/test paths and decisions to inspect. Grep hits, rankings, heuristic alerts and guesses are *leads*, not findings.
3. **PROVE.** State the evidence required to report a defect or credible absence, including source identity/freshness if materially relevant. Check positive and valid safe-control examples.
4. **DO NOT REPORT.** Define common false positives: intended idempotency, valid retries, scheduled re-reads, established compatibility gates, tests-only scaffolding and incomplete source views when appropriate.
5. **PREFER.** The smallest proven fix, especially deletion, consolidation, clearer ownership or shortening a redundant control/data path. Do not introduce three new abstractions for a one-function defect.
6. **OUTPUT.** Express unambiguous results: `FINDING`, `CLEAN`, `LEAVE ALONE`, `INSUFFICIENT EVIDENCE`, and any documented contract-specific statuses. Partial inspection must not become repository-wide "clean".
7. **Portable invocation.** A skill must be independently usable when loaded directly; it cannot secretly require Ping-Pong state, a sibling reviewer, specific model provider, companion ChatGPT tool, or an artifact store.
8. **Quality-evaluation separation.** Canonical source checks establish structural validity; model-host preflights establish adapter compatibility; only **EvalShot** independent, frozen comparative evaluation can support a measured behavioral uplift claim.
9. **Version and compatibility.** Update prompt references, catalog and adapter output together when schema changes. If a skill splits, preserve source/discovery identity and evaluate neighboring selection to prevent two reviewers owning the same trigger.
10. **No fixed quota.** Do not require agents to invent defects, fill a minimum count, or run expensive duplicate reviews merely because a flow describes nine reviewers.

Use [CONTRIBUTING.md](CONTRIBUTING.md) and `skill-contract-review` for the authoring contract. The recommended prompt structure is **INVARIANT → HUNT → PROVE → DO NOT REPORT → PREFER → OUTPUT** when that form fits the task.

Test what a user or host depends on. Check actual bindings, permissions and behavior. Allow guides and prompt headings to be reworded freely unless a consumer parses them. Update the current instructions when the reader's next action changes. Keep progress reports in the issue or handoff.

## Reviewer authority and run-artifact security

- **Default reviewer = read-only.** Optional `review_artifact` access is a scoped sink into the configured run root, not general file write; coordinator's `review_artifact_read` is a selective named report read, not unrestricted browsing.
- Storage is inert until `AGENTS_COOKBOOK_RUN_DIR` is explicitly set. Reject path traversal, foreign run IDs and escapes from the selected root. A fake passing receipt does not authorize arbitrary filesystem writes.
- Preserve the native deny-by-default reviewer boundary across host upgrades and run actual compatibility checks before claiming support.
- OpenCode reads the canonical skills through native configuration and can link the reviewer wrappers. Pi gets the coordinator agents and uses `pi-open-agents` **0.1.26** for the native review flow. Version 0.1.27 is incompatible with the current read-only inheritance model. Do not assert that unknown future versions work without real tests.
- The **model provider/host owns context limits and compaction**. `protocols/context-discipline.md` is evidence-selection guidance, not a universal token reserve, model window requirement or admission threshold.
- Use `--dry-run` and exact canonical path checks when changing host links. Preserve foreign conflicts and use explicit cleanup for owned legacy files. Never delete user files or follow untrusted symlinks without explicit permission.
- This is a **public repository**: no private project names, source paths, customer/user screenshots, proprietary prompts, credentials, unreleased model data or private runtime traces in public examples/issues/PRs/CI logs.

## Changes belonging elsewhere

- A new repo observer fact, source/freshness relationship or impact-analysis API → [Hashmarks](https://github.com/Hugloss/Hashmarks); skills may *consume* evidence, not duplicate its indexing engine.
- A new bounded command-execution bridge, evidence scorer, benchmark suite or grader → [EvalShot](https://github.com/Hugloss/EvalShot); do not add one to adapters or `scripts/` here.
- Native agent task lifetime, cancellation, retry, run store and execution Journal → [OH-Goon](https://github.com/oh-goon/oh-goon) or the selected host; never implement an implicit scheduler in prompts.
- A new domain-specific research model, training dataset or external API integration → that domain's own repository. Cookbook skills remain portable and must not embed private data.
- Model-backed "this prompt improved outcomes" → independent matched EvalShot trials using a frozen cookbook checkout, not a self-reported score.

## Local-first validation and install controls

This project is Markdown/Node/shell/Python helper tooling; it is **not** a package requiring PyTorch, GPU support, model weights, a database or broad `uv` extras. Core source checks should not contact a model or download host dependencies.

Documented commands, selected by scope:

```sh
scripts/check-canonical-sources.sh
scripts/link-pi-local.sh --dry-run
scripts/link-opencode-local.sh --dry-run
scripts/smoke-opencode-scripts.sh
node --test scripts/test-*.js
bash scripts/smoke-run-artifacts.sh
node scripts/check-pi-reviewer-boundary.js
python3 scripts/test-package-agensi.py
python3 scripts/package-agensi.py --output-dir dist/agensi
```

`scripts/preflight-pi-ping-pong.sh` is the opt-in preflight for the installed Pi reviewer flow. Individual skill use has no preflight prerequisite. Do not trigger automatic model campaigns or burn GitHub Actions minutes for a docs-only rewrite beyond existing repository policy.

The Agensi exporter builds candidate packs, **not** published Agensi listings. Publishing or replacing listings requires a separate explicit submission/approval. It must not upload unrelated local files or private project content.

## PR and evidence checklist

- Did this change keep one canonical skill definition and real owner? Are agent permissions still deny-by-default and host-specific adaptation narrow?
- Does the skill prove findings without falsely manufacturing them? Are meaningful negative/control cases documented? Are missing evidence and clean outcomes distinct?
- Do installation, run artifacts and provider interactions preserve security and local-only validation? Are links actual files/entrypoints in this repository?
- If measuring benefit, link a qualified **EvalShot** benchmark; don't claim accuracy from structural CI or a model-free fixture.
- State which local tests actually ran, which were unavailable and why; preserve pre-existing host compatibility.
- Keep public changes generic and free of confidential or unrelated project breadcrumbs.


## Documentation-only CI budget rule

For a **strictly prose-only** change to `AGENTS.md` or another Markdown guide, verify the actual references and neighboring owner contracts locally. A commit marked `[skip ci]` may be used to avoid a hosted PR run **only** when no executable code, test, policy/schema data, packaging, source manifest or workflow behavior is changed and no required remote check is being represented as passing. Never use `[skip ci]` for runtime, security, data-eligibility or benchmark-behavior changes. A skipped run is **not** a test pass.

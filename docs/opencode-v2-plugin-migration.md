# OpenCode 2 server-plugin load failure: migration rationale and acceptance plan

**Status:** Proposed compatibility work. This document describes a reported failure and its repository-grounded cause; it does **not** provide a V2 implementation or claim native V2 qualification.

## Symptom and impact

An installation using OpenCode **2.4.3** reported that `~/.config/opencode/plugins/agents-cookbook-review-artifact.js` failed at server startup:

```text
Plugin must export a default definition with an id and an effect or setup function.
```

This is a **reported runtime observation**, not a native V2 test performed by this documentation change. The installed entry is rejected before the cookbook's artifact tools can register. The problem affects the optional `review_artifact` and `review_artifact_read` integration; it does not establish that canonical Markdown agents and skills fail to load.

Unsetting `AGENTS_COOKBOOK_RUN_DIR` does **not** avoid the entrypoint schema error: the host still loads and validates the plugin module even though the V1 adapter would have registered no artifact tools.

## Why it happens

The repository already declares that its full OpenCode integration targets **1.x**, but the local installer has no matching version gate before writing the plugin entry.

1. [`scripts/lib-opencode.sh`](../scripts/lib-opencode.sh) generates a host-local entry that imports `tool` from **`@opencode-ai/plugin`** and exposes only a named factory:
   ```js
   import { tool } from "@opencode-ai/plugin";
   import { AgentsCookbookReviewArtifacts as createArtifacts } from "file:///…/adapters/opencode/review-artifact.js";
   export const AgentsCookbookReviewArtifacts = () => createArtifacts(tool);
   ```
   The `file:///` path above is illustrative; the installer embeds the active checkout location.
2. [`scripts/link-opencode-local.sh`](../scripts/link-opencode-local.sh) calls `install_opencode_entry` without choosing a plugin format based on the selected OpenCode major version. A successful link operation is therefore **not** evidence that the host will load the entry.
3. OpenCode 2 expects a **default-exported definition** with a string `id` and an `effect` or `setup` function. The generated V1 entry has no `default` export and does not implement V2 registration.
4. [`adapters/opencode/review-artifact.js`](../adapters/opencode/review-artifact.js) implements V1 `tool` factories and V1-style execution context. Adding only `export default` would not establish compatible tool registration, identity, permissions, or receipts in V2.
5. [`scripts/preflight-opencode-ping-pong.sh`](../scripts/preflight-opencode-ping-pong.sh) deliberately rejects unsupported full V2 integration, but that happens **after** or independently of installation; it does not prevent a V1 file from being installed and rejected at startup.

This is a **host API/installer compatibility mismatch**, not a bad review prompt or corrupt artifact.

Upstream migration guidance:
- [OpenCode V1-to-V2 migration](https://opencode.ai/v2/docs/migrate-v1)
- [OpenCode plugin migration](https://opencode.ai/docs/build/plugins/migrate-v1)

## Why this needs an update

- **Broken startup experience:** installing the cookbook can leave a persistent plugin load error on OpenCode 2 even when artifact mode is disabled.
- **Misleading success:** the installer can report success while native review-artifact tools are unavailable.
- **Unnecessary collateral damage:** the full `unlink-opencode-local.sh` removes cookbook-owned agents, skills, and Pi integration as well as the plugin; these do not all need removal to address this one error.
- **Security cannot be guessed:** an unverified V2 shim could silently weaken the reviewer-only write / primary-only read boundary, native caller identity, run-root confinement, and receipt integrity.
- **Maintainability:** the repository already documents V1-only compatibility, so installation and preflight must make the same supported-version decision.

## Proposed delivery

### P0 — Make installation safe for unsupported or undetected hosts

1. Detect and explicitly classify the installed OpenCode API major version before installing or replacing its plugin entry; handle no binary, unsupported versions, and unusual/unknown version output without guessing compatibility.
2. For verified V1, preserve the existing entry, artifact contracts, permissions, and current install behavior.
3. For V2 **until it has a qualified adapter**, skip V1 plugin installation and report precisely that agents/skills remain usable but review-artifact tools are unavailable. Do not claim that the full OpenCode flow is supported.
4. Reconcile *only* an **exactly matching cookbook-owned generated V1 entry** already installed in a V2 config, with an explicit dry-run and clear diagnostics. Preserve modified entries, foreign plugins, unrelated links, custom aliases and Pi extensions; do not delete or overwrite them automatically.
5. Make repeated dry-run/install/uninstall sequences idempotent, and avoid requiring `--force` to hide incompatible-plugin behavior.
6. Update installation and troubleshooting documentation with a targeted mitigation for the installed plugin; do not recommend downgrading OpenCode or full cookbook removal as the normal fix.

### P1 — Port the bounded artifact integration to native V2

1. Add a narrow native V2 entry/adapter using `@opencode/plugin` with the required default definition (`id` plus `setup` or `effect`). Confirm the actual released API and runtime tool registration before implementing.
2. Keep a **single canonical artifact contract** for the named reviewer write and primary read; host-specific implementations should not fork business rules.
3. Establish trusted **native agent/session identity** for tool executions. Never substitute a user-supplied artifact ID for authenticated caller identity or assume the V1 `context.agent` / `sessionID` shape is present in V2.
4. Preserve deny-by-default reviewer permissions, optional activation through `AGENTS_COOKBOOK_RUN_DIR`, isolated run ownership, bounded body/summary limits, known reviewer IDs, symlink/path containment and write-once behavior.
5. Preserve receipt run/reviewer/runtime identification, integrity checks (hash and length), and selective primary-only reads. Receipt integrity is consistency evidence, **not cryptographic authentication** against an actor who can rewrite both files.
6. Ensure V1 remains operational and Pi behavior unchanged. Only enable V2 integration after an actual supported-runtime qualification has passed.

### P2 — Prove the fix with local-first regression coverage

| Case | Required result |
| --- | --- |
| V1 native installation and plugin load | Existing artifact-off/on behavior remains valid |
| V2 install with no V2 adapter qualified | No cookbook V1 plugin load error; transparent skip message |
| Reinstall / dry-run / uninstall | Idempotent, correct ownership checks, no unexpected changes |
| Existing cookbook-owned V1 entry on V2 | Safely and narrowly reconciled; foreign/modified entry preserved |
| Missing/unknown OpenCode version | Fail closed for artifact installation; prompt-only options explained |
| Native V2 entry with run dir unset | No artifact tools exposed and no loader error |
| Native V2 entry with run dir set | Correct two tools registered with verified role boundaries |
| Reviewer write / primary read | Allowed only with trusted identity and matching receipt |
| Spoofed agent / mismatched artifact ID / primary write / reviewer read | Denied |
| Traversal, symlink escape, foreign run, modified/missing receipt, oversized content | Denied |
| V1 and Pi regression suites | No regression in existing supported hosts |

Distinguish source/fixture checks from **native host API and tool-execution evidence**. Full V2 support must not be announced on the basis of static registration, a successful install, or a model-free fixture alone. Native registration, allowed/denied calls and the effective permission surface must be exercised before promotion. Model-backed review quality remains a separate evaluation concern.

## Temporary operator mitigation (before P0 is released)

Inspect the exact OpenCode plugin entry first:

```sh
ls -l ~/.config/opencode/plugins/agents-cookbook-review-artifact.js
```

If it is verified as the cookbook-generated V1 entry and there is no need to retain that plugin file, remove **only that exact entry** from the local OpenCode plugin directory. Restart OpenCode and verify the specific load error no longer occurs. Do not blindly delete a customized or unrelated file.

Avoid using the full cookbook uninstaller for this single-plugin issue unless complete removal of cookbook agents, skills, and the Pi extension is also intended. The portable Markdown sources remain useful, but artifact-backed review tools stay unavailable on V2 until ported and qualified.

## Boundaries and completion criteria

**In this documentation PR:** describe the known failure, implementation ownership, safe mitigation, migration stages and native security gates. No executable behavior changes and no claim that OpenCode 2 is now supported.

**P0 complete when:** installation no longer introduces or preserves an *owned* incompatible V1 plugin on V2, preserves foreign/custom files, and proves V1/Pi compatibility with focused tests.

**P1 complete when:** the real V2 loader accepts the native plugin; both scoped tools and denial controls work using trustworthy native identity and verified artifact receipts; the installer selects the qualified adapter; the documentation and full preflight agree.

**Non-goals:** rewriting canonical prompts, adding a general agent runtime, changing model/provider configuration, weakening permission ceilings, introducing a separate artifact store, or asserting new platform/release support without evidence.

Related evidence: [existing runtime compatibility review](runtime-compatibility-review-2026-10-30.md), [installation version table](installation.md#runtime-versions), and [repository ownership rules](../AGENTS.md).

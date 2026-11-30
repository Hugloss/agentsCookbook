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
- [OpenCode V1-to-V2 migration](https://opencode.ai/docs/migrate-v1)
- [OpenCode plugin migration](https://opencode.ai/docs/build/plugins/migrate-v1)

## Why this needs an update

- **Broken startup experience:** installing the cookbook can leave a persistent plugin load error on OpenCode 2 even when artifact mode is disabled.
- **Misleading success:** the installer can report success while native review-artifact tools are unavailable.
- **Unnecessary collateral damage:** the full `unlink-opencode-local.sh` removes cookbook-owned agents, skills, and Pi integration as well as the plugin; these do not all need removal to address this one error.
- **Security cannot be guessed:** an unverified V2 shim could silently weaken the reviewer-only write / primary-only read boundary, native caller identity, run-root confinement, and receipt integrity.
- **Maintainability:** the repository already documents V1-only compatibility, so installation and preflight must make the same supported-version decision.

## Proposed delivery

### P0 — Make installation safe for unsupported or undetected hosts

1. Bind the OpenCode major version to the server that will read the selected config directory. V1 and V2 can share config locations. A version probe on `PATH` establishes that binary's version, so use it for selection only when it identifies the host serving the destination. Offer prompt-only use or an isolated config when the host or destination is ambiguous. See [OpenCode config migration](https://opencode.ai/docs/migrate-v1#use-your-existing-configuration).
2. For a destination verified to serve V1 only, keep the current V1 entry and artifact contracts. For unsupported or unverified destinations, skip installing or replacing the OpenCode artifact plugin and report the reason, selected path, and any existing entry that needs operator attention. Keep canonical prompt linking and the supported Pi setup available.
3. In a verified V2-only config, reconcile the exact generated V1 entry from this checkout or the same-named legacy symlink to this checkout's canonical OpenCode adapter. Use the existing ownership checks, show the action in dry-run, and preserve modified entries, other checkouts' entries, custom aliases and unrelated files. Leave entries in shared or ambiguous destinations in place pending operator review.
4. Report an intentional plugin skip in installer and quick-preflight output. Quick preflight checks installed files and links. Full preflight must continue to reject unsupported runtime combinations. Keep install, dry-run and uninstall idempotent, including when the plugin is skipped.

### P1 — Port the bounded artifact integration to native V2

1. Add a narrow native V2 entry/adapter using `@opencode/plugin` with the required default definition (`id` plus `setup` or `effect`). Confirm the actual released API and runtime tool registration before implementing.
2. Keep a single canonical artifact contract for the named reviewer write and primary read.
3. Verify the native agent and session identity supplied at tool execution and bind the allowed operation to that identity. Confirm the released V2 context at the call site. The tool argument selects an artifact and carries no caller authority.
4. Preserve deny-by-default reviewer permissions, isolated run ownership, body and summary limits, known reviewer IDs, symlink and path containment, and write-once behavior. Test optional activation through `AGENTS_COOKBOOK_RUN_DIR` in the server process that executes the tools. Use an isolated standalone server or a verified service environment and a fresh absolute run root for each artifact-backed run. See [OpenCode service environment](https://opencode.ai/docs/network/#service).
5. Preserve receipt run, reviewer and runtime identification, report hash and length checks, and selective primary-only reads. Receipt integrity establishes consistency. Caller authorization comes from native identity and permissions.
6. Keep the V1 and Pi integrations operational. Qualify the V2 plugin against an actual supported runtime before enabling it in the installer.

### P2 — Prove the fix with local-first regression coverage

| Case | Required result |
| --- | --- |
| V1 native installation and plugin load | Existing artifact-off/on behavior passes |
| Fresh install into a verified V2 config before V2 qualification | V1 entry is absent and installer and quick preflight report the skip |
| PATH version cannot be tied to the destination server, or both majors use the destination | Existing entries stay untouched, plugin installation is skipped, and the output explains prompt-only use or config isolation |
| Reinstall / dry-run / uninstall | Idempotent, correct ownership checks, dry-run leaves files untouched |
| Existing V1 generated file or legacy symlink in a V2-only config | Reconcile exact owned forms; preserve and report modified or foreign entries |
| Missing, unsupported or unrecognized OpenCode version | Skip plugin installation with diagnostics and keep prompt and Pi setup available |
| Native V2 entry in a server with run dir unset | No artifact tools exposed and no loader error |
| Native V2 entry in a server with a fresh absolute run dir | Both tools register and enforce verified role boundaries in the intended server environment |
| Reviewer write / primary read | Allowed with trusted caller identity and matching receipt |
| Spoofed agent / mismatched artifact ID / primary write / reviewer read | Denied |
| Traversal, symlink escape, foreign run, modified or missing receipt, oversized content | Denied |
| Effective V2 delegation permissions | Coordinators can delegate to the nine cookbook reviewers. Other installed subagents and delegation by a reviewer are denied. |
| Native V2 reviewer flow with artifacts off and on | Children retain read-only permissions and gain only scoped artifact write when enabled. The native session proves completed, usable results for the expected reviewers. |
| V1 and Pi regression suites | Existing supported installations, permission boundaries and flow checks pass |

The current coordinators expect a completed result from V1 `task`. V2
`subagent` returns a launch acknowledgement and delivers completion
separately. Adapt delegation to the V2 contract and correlate completion
with the launched child session and expected reviewer. Count a review when
a terminal child result contains usable output. Verify native V2 agent, skill and tool discovery in full preflight
and update the session checker to consume native V2 evidence.
See the [V2 delegation source](https://github.com/anomalyco/opencode/blob/4e517ca4987fd57daffef1b47dd16c31c165b114/packages/core/src/tool/plugin/subagent.ts#L15-L51),
the [current session checker](../scripts/check-opencode-session.sh) and
[local flow qualification](local-runtime-qualification.md#3-qualify-opencode-full-flow).

Qualify plugin registration and allowed and denied calls on the native host.
Qualify full-flow support with completed native reviewer results and effective
permissions in both artifact modes. Record fixture results as local regression
evidence and model-backed review quality under the existing evaluation contract.

## Temporary operator mitigation (before P0 is released)

Identify the plugin path from the affected server's error. The installer uses
`--global-dir` if provided, then `$XDG_CONFIG_HOME/opencode` when set, then
`~/.config/opencode`. The entry is
`plugins/agents-cookbook-review-artifact.js` beneath that directory.

From the original cookbook checkout, run the uninstaller in dry-run mode with
the same environment and any destination options used to install:

```sh
scripts/unlink-opencode-local.sh --dry-run
```

Look for `type=OpenCodeArtifactEntry status=would_remove` or
`type=LegacyOpenCodeArtifactPlugin status=would_remove` on the exact path
reported by the server. The first verifies the generated file's bytes and
the second verifies the known symlink target. If neither matches, leave the
file in place and investigate its source before changing it.

Move only the verified entry outside the affected server's plugin discovery
directories. Restart that server and check the new server log for a
recurrence of the load error. For the local managed V2 server, use
`opencode service restart`.
For a standalone, foreground or remote server, use that server's launch
procedure. See [OpenCode server troubleshooting](https://opencode.ai/docs/troubleshooting/#check-the-background-service).

Use the [prompt-only setup](installation.md#prompt-only-use) on V2 until the
installer is gated. Rerunning the current helper recreates the V1 entry.
Artifact tools on V2 require a qualified native adapter.

## Boundaries and completion criteria

**Status of this PR.** The changes document the failure, operator mitigation,
and installer and runtime acceptance criteria.

**P0 is complete** when the installer skips the plugin for unsupported or
unverified destinations, reconciles both exact owned V1 forms in verified
V2-only configs, and preserves existing supported V1 and Pi setups. Installer
and quick-preflight diagnostics must reflect the selected behavior.

**P1 is complete** when a supported native V2 server loads the plugin and the
scoped tools pass identity, permission and receipt controls in the intended
server environment.

**Full V2 flow support** also requires the P2 native delegation and completion
checks with artifacts off and on, plus agreement between the installer, full
preflight and documentation.

**Non-goals:** rewriting canonical prompts, adding a general agent runtime, changing model/provider configuration, weakening permission ceilings, introducing a separate artifact store, or asserting new platform/release support without evidence.

Related evidence: [existing runtime compatibility review](runtime-compatibility-review-2026-10-30.md), [installation version table](installation.md#runtime-versions), and [repository ownership rules](../AGENTS.md).

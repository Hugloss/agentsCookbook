# OpenCode 2 server-plugin load failure: migration rationale and acceptance plan

**Status.** The installer gates the V1 plugin and supports explicit
reconciliation of owned entries in V2-only configurations. The native V2
plugin and full-flow qualification are still pending.

## Symptom and impact

An installation using OpenCode **2.4.3** reported that `~/.config/opencode/plugins/agents-cookbook-review-artifact.js` failed at server startup:

```text
Plugin must export a default definition with an id and an effect or setup function.
```

This reported error occurs before the cookbook's optional `review_artifact`
and `review_artifact_read` tools register. Canonical Markdown skills can be
loaded independently of the artifact plugin.

The host loads and validates the plugin module even when
`AGENTS_COOKBOOK_RUN_DIR` is unset.

## Why it happens

Full OpenCode integration targets **1.x**. Older versions of the helper
installed the V1 entry without checking OpenCode's version.

1. [`scripts/lib-opencode.sh`](../scripts/lib-opencode.sh) generates a host-local entry that imports `tool` from **`@opencode-ai/plugin`** and exposes only a named factory:
   ```js
   import { tool } from "@opencode-ai/plugin";
   import { AgentsCookbookReviewArtifacts as createArtifacts } from "file:///…/adapters/opencode/review-artifact.js";
   export const AgentsCookbookReviewArtifacts = () => createArtifacts(tool);
   ```
   The `file:///` path above is illustrative; the installer embeds the active checkout location.
2. OpenCode 2 expects a **default-exported definition** with a string `id`
   and an `effect` or `setup` function. The generated V1 entry exports a
   named factory.
3. [`adapters/opencode/review-artifact.js`](../adapters/opencode/review-artifact.js)
   uses V1 tool factories and execution context. V2 also needs its own
   registration, native caller identity and compatible tool permissions.

OpenCode documents the new configuration and plugin contracts.

- [OpenCode V1-to-V2 migration](https://opencode.ai/docs/migrate-v1)
- [OpenCode plugin migration](https://opencode.ai/docs/build/plugins/migrate-v1)

## Installer mitigation and V2 plan

### P0 — Gate V1 plugin installation

[`scripts/link-opencode-local.sh`](../scripts/link-opencode-local.sh) creates
the V1 entry when the selected `opencode --version` reports 1.x and the
destination matches the default OpenCode directory or an absolute
`OPENCODE_CONFIG_DIR`. When that check skips the plugin, the installer still
links the canonical prompts and Pi adapter. Existing plugin entries stay in
place by default.

V1 and V2 can share configuration locations. The version probe identifies the
local CLI. Use the CLI that serves the destination, or separate the
configurations if a V2 server also reads the V1 destination. For a shared
directory that V2 reads, select V2 when running the helper. See
[OpenCode config migration](https://opencode.ai/docs/migrate-v1#use-your-existing-configuration).

For a V2-only configuration, explicitly opt in to moving an owned entry.
The installer and `--quick` preflight report the plugin decision. When V1
installation is skipped, quick preflight reports an existing entry as requiring
review. Full preflight runs native tool checks for a selected V1 CLI and its
matching configuration destination.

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
| Selected destination does not match the default config directory or absolute `OPENCODE_CONFIG_DIR` | Skip plugin installation and preserve existing entries |
| Existing entry in a shared config with V2 selected and no reconciliation flag | Skip plugin installation and preserve the existing entry for operator review |
| Reinstall / dry-run / uninstall | Idempotent, correct ownership checks, dry-run leaves files untouched |
| Explicit reconciliation of an existing entry in a V2-only config | Move exact owned V1 forms outside plugin discovery. Preserve and report modified or foreign entries. |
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

## Reconcile an existing V1 entry

Find `plugins/agents-cookbook-review-artifact.js` in the affected server's
error and confirm that only OpenCode 2 reads the configuration directory.
Select the V2 CLI on `PATH` and run these commands from the cookbook checkout
that installed the entry.

```sh
opencode --version
scripts/link-opencode-local.sh --dry-run --reconcile-opencode-v2
```

The example uses the default directory, `$XDG_CONFIG_HOME/opencode` when set
or `~/.config/opencode`. For a custom directory supply its absolute path
as both `OPENCODE_CONFIG_DIR` and `--global-dir`. Include the other destination
options you normally use for the prompt and Pi links. Confirm the dry-run line
with `status=would_archive` names the exact entry and its planned backup. Rerun
with the same options and omit `--dry-run` to apply the move.

```sh
scripts/link-opencode-local.sh --reconcile-opencode-v2
```

The helper moves an exact generated entry or the known symlink to this
checkout's adapter into a timestamped backup at the config root, outside
`plugins/`. The option uses the usual install path for the canonical prompt
and Pi links. It preserves modified or foreign plugin entries and skips
symlinked plugin directories. The same ownership and path checks apply with
`--force`.

Restart the affected server and check the new server log for a recurrence of
the load error. For the local managed V2 server, use `opencode service restart`.
For a standalone, foreground or remote server, use that server's launch
procedure. See [OpenCode server troubleshooting](https://opencode.ai/docs/troubleshooting/#check-the-background-service).

If the originating checkout predates this option, use
`scripts/unlink-opencode-local.sh --dry-run` with the original destination
options. A `would_remove` line of type `OpenCodeArtifactEntry` or
`LegacyOpenCodeArtifactPlugin` for the exact path establishes ownership.
Move that entry outside plugin discovery after confirming the config is
V2-only. For any other result, leave the file in place and investigate its
source.

## Boundaries and completion criteria

**P0 scope.** The version and destination guard, explicit reconciliation and
quick-preflight diagnostics cover installation and cleanup. The full V2 flow
still requires the native plugin and qualification below.

**P1 is complete** when a supported native V2 server loads the plugin and the
scoped tools pass identity, permission and receipt controls in the intended
server environment.

**Full V2 flow support** also requires the P2 native delegation and completion
checks with artifacts off and on, plus agreement between the installer, full
preflight and documentation.

**Non-goals:** rewriting canonical prompts, adding a general agent runtime, changing model/provider configuration, weakening permission ceilings, introducing a separate artifact store, or asserting new platform/release support without evidence.

Related evidence: [existing runtime compatibility review](runtime-compatibility-review-2026-10-30.md), [installation version table](installation.md#runtime-versions), and [repository ownership rules](../AGENTS.md).

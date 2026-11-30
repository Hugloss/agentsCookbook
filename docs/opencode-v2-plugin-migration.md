# OpenCode V1 plugin retirement

The cookbook links canonical prompts for OpenCode. The retired V1 artifact
plugin and full-flow checks were present in the
[previous cookbook revision](https://github.com/Hugloss/agentsCookbook/tree/faeddd9e99b5441fcc74c0d1312c95adbe8c475d).
The native review flow uses [Pi](local-runtime-qualification.md).

## Reconcile an existing V1 entry

OpenCode 2.4.3 was reported to reject the old V1 entry before it could register
artifact tools. It loads the module even when `AGENTS_COOKBOOK_RUN_DIR` is unset.
The report and original migration analysis are in [PR #275](https://github.com/Hugloss/agentsCookbook/pull/275).

Find `plugins/agents-cookbook-review-artifact.js` in the affected server's
error. From the same cookbook checkout that installed it, preview the archive:

```sh
scripts/link-opencode-local.sh --dry-run --reconcile-opencode-v2
```

The default configuration directory is `$XDG_CONFIG_HOME/opencode` when set,
or `~/.config/opencode`. Pass `--global-dir DIR` for a custom destination.
Confirm the `status=would_archive` line identifies the exact entry and backup,
then rerun with the same options and omit `--dry-run`.

```sh
scripts/link-opencode-local.sh --reconcile-opencode-v2
```

This archives the exact generated V1 entry or a legacy symlink to this
checkout's former adapter. The timestamped backup lives at the config root,
outside plugin discovery. Modified entries, entries from other checkouts and
symlinked destination directories stay in place. The archive command works
without the OpenCode CLI. Run the [ordinary installer](installation.md#install)
separately to update the prompt links and Pi adapter.

Restart the affected OpenCode server and check its new log. The local managed
server uses `opencode service restart`. Use the corresponding launch procedure
for a standalone or remote server. See [OpenCode troubleshooting](https://opencode.ai/docs/troubleshooting/#check-the-background-service).

## Future native V2 integration

A V2 port would need the native plugin definition and tool registration,
trusted caller identity, scoped artifact I/O, deny-by-default reviewer tools
and completed native reviewer evidence. V2 delegation returns a launch
acknowledgement separately from the child result, so flow qualification must
bind completion to the expected reviewer and child session.
[Plugin migration guide](https://opencode.ai/docs/build/plugins/migrate-v1)
· [V2 delegation source](https://github.com/anomalyco/opencode/blob/4e517ca4987fd57daffef1b47dd16c31c165b114/packages/core/src/tool/plugin/subagent.ts#L15-L51).

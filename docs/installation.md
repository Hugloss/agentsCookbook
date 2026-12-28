# Installation and platform support

The Markdown prompts are platform-independent. The repository-owned helper scripts are not.

## Supported paths

### Prompt-only use

Load the relevant `skills/<name>/SKILL.md` and its referenced resources. When
copying or importing a skill, preserve the complete `skills/<name>/` directory,
including any `references/`, `assets/`, scripts, and optional UI metadata. A copy
of `SKILL.md` alone can omit instructions required by that skill.

In a native installation, resolve relative references from the installed skill
folder. Through a remote connector such as Agensi, retrieve the referenced text
through that connector; archive paths do not imply a local checkout. The host
must provide the source access and tools the task needs. See the
[delivery routes](agensi-distribution.md#choose-the-delivery-route) for Agensi
and ChatGPT environments with native personal-skill support.

### Local link helpers

The link helpers are **tested on Ubuntu/Linux and WSL** through repository CI and local development.

The helpers require a Unix-like environment with the following tools.

- Bash;
- Git;
- standard Unix/GNU filesystem utilities such as `ln`, `readlink`, and `realpath`;
- symlink support;
- Node.js for Pi catalog checks, repository validation and legacy OpenCode plugin verification.

On native macOS or Windows, use the host's normal skill discovery or load a Markdown prompt directly.

## Runtime versions

OpenCode 2 loads skills through its native configuration. The checked Pi
versions for the full review flow come from the 2026-10-30 compatibility
review.

| Component | Evidence and integration status |
| --- | --- |
| Pi 1.4.0 (`@earendil-works/pi-coding-agent`) | Real extension loader and native permission/delegation helpers exercised in an isolated installation. Requires Node.js >=22.19.0. This evidence does not include a model-backed child session. |
| `pi-open-agents` 0.1.26 | Concrete integration baseline after the lifecycle and delegation fixes. Pin it explicitly for this flow; run preflight against the actual installation. |
| `pi-open-agents` 0.1.27 | Native inherited tool ceiling and rule composition block this cookbook's deny-by-default reviewer flow. Preflight rejects it. Later versions require fresh compatibility evidence. |

The exact source revisions, reproduced failures, fixes, and evidence limits are
recorded in the [runtime compatibility review](runtime-compatibility-review-2026-10-30.md).
The [local runtime qualification guide](local-runtime-qualification.md) separates
installation/preflight from successful session evidence. Native Pi parent
`tools[].status: "done"` records do not encode a tool's successful outcome;
full session qualification needs actual child result evidence when those logs
cannot prove it.

## Install

Clone the cookbook once and keep it at a stable path.

```bash
git clone https://github.com/Hugloss/agentsCookbook.git
cd agentsCookbook
```

### Migrating from the combined installer

Replace any combined setup command in your scripts. Use the OpenCode helper
only for the optional reviewers. Pass `--pi-agent-dir` to the Pi helper.
The new linkers stop on foreign conflicts and no longer accept `--force`.
Review those conflicts before moving files. The old `--shared-skill-dir`
option is available for legacy cleanup and Pi preflight only. Check both
hosts before [removing old links](#clean-up-a-previous-combined-installation).
No installer edits native settings.

### OpenCode skills

Add the absolute path to the checkout's `skills/` directory to the native
`skills` array in the OpenCode server's `opencode.json` or `opencode.jsonc`.
Keep your existing settings and skill sources.

```json
{
  "skills": ["/absolute/path/to/agentsCookbook/skills"]
}
```

OpenCode discovers the skills at the checkout, where their supporting
files remain available. For a server on another machine, use the path on
that server.
See [native OpenCode skill sources](https://opencode.ai/docs/skills/#sources).

### Optional OpenCode reviewer wrappers

After configuring skills, preview and run the optional helper for the nine
read-only reviewer wrappers.

```bash
scripts/link-opencode-local.sh --dry-run
scripts/link-opencode-local.sh
```

The helper links the wrappers into the OpenCode agent directory. The default
config root is `$XDG_CONFIG_HOME/opencode` when set or `~/.config/opencode`.
For a custom config root, pass `--global-dir DIR` and use the matching
`OPENCODE_CONFIG_DIR` in the OpenCode server's launch environment.

### Pi review flow

Select [Pi 1.4.0 and the checked extension](#runtime-versions). The Pi helper
links all twelve agents, canonical skills, and the adapter into the selected
Pi profile. Preview changes before installing. Resolve any foreign conflict
reported by the helper before rerunning it.

```bash
scripts/link-pi-local.sh --dry-run
scripts/link-pi-local.sh
pi install npm:pi-open-agents@0.1.26
```

The Pi commands use `PI_CODING_AGENT_DIR` or default to `~/.pi/agent`.
The helper also accepts `--pi-agent-dir DIR`. Use a filesystem path for the
profile. The helpers expand a leading `~/`. For a custom profile, set
`PI_CODING_AGENT_DIR` to its absolute path for Pi's package installation,
preflight, and launch. Keep the profile's agent directory outside OpenCode's
agent discovery roots. The helper links into `agents/`, `skills/`, and
`extensions/` in that profile.

The planning and build coordinators read the installed
[milestone-authoring](../skills/milestone-authoring/SKILL.md) skill when
work needs decomposition. The default is
`~/.pi/agent/skills/milestone-authoring/SKILL.md`. For a custom profile or
a legacy shared skill directory, supply its trusted absolute skill path in
the request if the host does not provide it. Pi's planning role replaces
the session prompt, so the session skill list may be unavailable.
An unreadable definition leaves milestone readiness unassessed.

The link helpers do not install Pi or its packages. Pi stores npm declarations
in `settings.json` under `packages`, for example
`"packages": ["npm:pi-open-agents@0.1.26"]`. Use the native package command,
then run [Pi preflight](local-runtime-qualification.md#1-install-and-preflight)
against the profile and project you will use.

## Removing the cookbook

For OpenCode skills, remove the checkout path from the native `skills` array.
To remove the OpenCode helper's agent links and any exact retired V1 plugin,
use the same `--global-dir` option you used for installation.

```bash
scripts/unlink-opencode-local.sh --dry-run
scripts/unlink-opencode-local.sh
```

For Pi, use the same profile or `--pi-agent-dir` option you used to install
the links.

```bash
scripts/unlink-pi-local.sh --dry-run
scripts/unlink-pi-local.sh
```

The unlink helpers remove links they can identify as belonging to this
checkout. Profile cleanup reports symlinked directories and continues in the
eligible real directories. When Pi and OpenCode agent paths overlap, cleanup
preserves the shared agents. Check the reported paths and separate the
profiles before retrying. Pass the same profile settings used at install
time. Run the helpers before moving or deleting the checkout. Use Pi's own
package workflow to remove `pi-open-agents`.

### Clean up a previous combined installation

To remove the three exact retired coordinator links from managed OpenCode
agent directories, use coordinator-only reconciliation. Include the same
`--global-dir DIR` on both commands if you used a custom destination.

```bash
scripts/unlink-opencode-local.sh --dry-run --reconcile-coordinators
scripts/unlink-opencode-local.sh --reconcile-coordinators
```

If your config root is a symlink, verify its real directory and pass that path
as `--global-dir`. Cleanup skips symlinked agent subdirectories. To archive an
exact legacy V1 plugin separately, follow the
[V1 plugin retirement guide](opencode-v2-plugin-migration.md#reconcile-an-existing-v1-entry).

After moving to host-specific skill discovery, remove older shared skill links
only if you no longer need them for another host. Use the same former shared
directory on both commands. The legacy cleanup refuses the active Pi skill
directory. Use the Pi uninstaller for that profile.

```bash
cookbook_old_skills="$HOME/.agents/skills"
scripts/unlink-opencode-local.sh --dry-run --shared-skill-dir "$cookbook_old_skills"
scripts/unlink-opencode-local.sh --shared-skill-dir "$cookbook_old_skills"
```

## Updating

Update the cookbook at its existing path so hosts continue to read the
canonical files. Rerun the Pi linker to reconcile its links. Rerun the optional
OpenCode linker to add reviewer links, and use the explicit cleanup commands
above for old links. Use the same destinations and preview with `--dry-run`.
Reload the host so it discovers the updated prompts.

Pin the checkout to a known revision for reproducible use. Agensi listings
and native personal-skill copies follow their own update workflows.

## Runtime configuration ownership

Canonical agent files contain role identity, skill bindings, permission boundaries
and prompt/output contracts. They do **not** set a model, temperature, thinking
level, context window, or compaction policy. The link helpers keep runtime
settings under the host's control.

Use the host's normal configuration resolution: global, project, per-agent and
explicit command-line settings remain the host's responsibility. In OpenCode,
configure models and per-agent inference options in your selected
`opencode.json`/`opencode.jsonc`; in Pi, use its native model selection and
settings. A missing option means native default behavior, not a cookbook default.
See [OpenCode configuration](https://opencode.ai/docs/config/) and
[agent options](https://opencode.ai/docs/agents/).

**Upgrade from older cookbook revisions:** previous wrappers supplied
`liteLLM/gemma4`, `liteLLM/gpt-oss`, `liteLLM/devstral`, and temperature
settings. They are no longer selected automatically. To preserve a previous
experiment, explicitly configure the desired model/options in the host and
record that configuration with the new campaign. Do not edit historical receipts
or frozen prompt revisions. Installing this revision does not migrate or rewrite
user settings.

Read-only roles, skill bindings, delegation limits, and the planning coordinator's
`systemPrompt: replace` remain unchanged: these define the selected role rather
than tune inference. Cookbook preflight verifies those role contracts, not a
particular model. The install regression exercises both untouched custom settings
(including false/zero values) and absent native configuration.

## Validation

Structural repository checks:

```bash
scripts/check-canonical-sources.sh
scripts/smoke-opencode-scripts.sh
scripts/smoke-run-artifacts.sh
node --test scripts/test-*.js
node scripts/check-pi-reviewer-boundary.js
```

For the native Ping-Pong/Ping-Ping review flows, run
`scripts/preflight-pi-ping-pong.sh` with `pi-open-agents` enabled. This check
covers the installed Pi flow. Standalone skills load through the host's normal
skill discovery.

Benchmark execution, the behavioral evaluation corpus, and Agent Economics tooling are maintained separately in [EvalShot](https://github.com/Hugloss/EvalShot). They are not prerequisites for installing or using the cookbook. For model-backed benchmark evaluation of skills, see [EvalShot's evaluation guide](https://github.com/Hugloss/EvalShot/blob/main/evals/README.md). For runtime/profile promotion, follow [local runtime qualification](local-runtime-qualification.md). Ordinary contribution checks follow [evaluation ownership and evidence](../CONTRIBUTING.md#evaluation-ownership-and-evidence).

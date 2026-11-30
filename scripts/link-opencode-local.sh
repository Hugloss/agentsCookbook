#!/usr/bin/env bash
set -euo pipefail

script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"
# shellcheck source=scripts/lib-opencode.sh
. "$script_dir/lib-opencode.sh"

usage() {
  cat <<'USAGE'
Usage: scripts/link-opencode-local.sh [--dry-run] [--force] [--reconcile-opencode-v2]
       [--global-dir DIR] [--pi-agent-dir DIR] [--shared-skill-dir DIR]

Link canonical agents and skills for OpenCode and Pi, and install the Pi
review-artifact extension. The OpenCode artifact plugin is retired.

Use --reconcile-opencode-v2 to archive a cookbook-owned legacy OpenCode entry
without installing or changing any links. Use --global-dir for a custom
configuration directory and --dry-run to preview the archive.
USAGE
}

dry_run=false; force=false; reconcile_v2=false
global_dir_arg=""; pi_agent_dir_arg=""; shared_skill_dir_arg=""
while [ "$#" -gt 0 ]; do
  case "$1" in
    --help) usage; exit 0 ;;
    --dry-run) dry_run=true ;;
    --force) force=true ;;
    --reconcile-opencode-v2) reconcile_v2=true ;;
    --global-dir) shift; ac_require_directory_arg --global-dir "${1:-}"; global_dir_arg="$1" ;;
    --pi-agent-dir) shift; ac_require_directory_arg --pi-agent-dir "${1:-}"; pi_agent_dir_arg="$1" ;;
    --shared-skill-dir) shift; ac_require_directory_arg --shared-skill-dir "${1:-}"; shared_skill_dir_arg="$1" ;;
    --*) usage >&2; ac_die "unknown option: $1" ;;
    *) usage >&2; ac_die "unexpected argument: $1" ;;
  esac
  shift
done

repo_root="$(ac_repo_root_from_script "${BASH_SOURCE[0]}")"
if [ -n "$global_dir_arg" ]; then global_dir="$(ac_absolute_path "$global_dir_arg")"; elif ! global_dir="$(ac_default_global_dir)"; then ac_die "HOME is not set"; fi

inspect_legacy_opencode_entry() {
  local plugins_dir="$global_dir/plugins" dest backup
  dest="$plugins_dir/$AC_LEGACY_OPENCODE_ARTIFACT_PLUGIN"
  if ! ac_path_has_no_symlinks "$plugins_dir"; then
    ac_info "ENTRY type=OpenCodeArtifactPlugin status=preserved path=$plugins_dir reason=symlinked_destination"
    return
  fi
  if [ ! -e "$dest" ] && [ ! -L "$dest" ]; then
    if [ "$reconcile_v2" = true ]; then ac_info "ENTRY type=OpenCodeArtifactPlugin status=absent path=$dest"; fi
    return
  fi
  if [ "$reconcile_v2" = false ]; then
    ac_info "ENTRY type=OpenCodeArtifactPlugin status=preserved path=$dest reason=existing_entry review_required=true"
    ac_info "Preview cleanup with --reconcile-opencode-v2 --dry-run and the same OpenCode config directory."
    return
  fi
  if [ ! -L "$dest" ] && [ -f "$dest" ]; then
    command -v node >/dev/null 2>&1 || ac_die "Node.js is required to verify legacy OpenCode entry ownership"
  fi
  if ! ac_legacy_opencode_entry_matches "$dest" "$repo_root"; then
    ac_info "ENTRY type=OpenCodeArtifactPlugin status=preserved path=$dest reason=ownership_not_verified"
    return
  fi
  backup="$(ac_backup_path_for "$global_dir/$AC_LEGACY_OPENCODE_ARTIFACT_PLUGIN")"
  if [ "$dry_run" = true ]; then
    ac_info "ENTRY type=OpenCodeArtifactPlugin status=would_archive path=$dest backup=$backup"
    return
  fi
  mv -nT -- "$dest" "$backup"
  if [ -e "$dest" ] || [ -L "$dest" ]; then
    ac_die "could not archive $dest; backup destination is in use"
  fi
  ac_info "ENTRY type=OpenCodeArtifactPlugin status=archived path=$dest backup=$backup"
}

if [ "$reconcile_v2" = true ]; then
  inspect_legacy_opencode_entry
  exit 0
fi

if [ -n "$pi_agent_dir_arg" ]; then pi_agent_dir="$(ac_absolute_path "$pi_agent_dir_arg")"; elif ! pi_agent_dir="$(ac_default_pi_agent_dir)"; then ac_die "HOME is not set"; fi
if [ -n "$shared_skill_dir_arg" ]; then shared_skill_dir="$(ac_absolute_path "$shared_skill_dir_arg")"; elif ! shared_skill_dir="$(ac_default_shared_skill_dir)"; then ac_die "HOME is not set"; fi

agent_src_dir="$(ac_agent_source_dir "$repo_root")"
skill_src_dir="$(ac_skill_source_dir "$repo_root")"
pi_adapter="$(ac_pi_artifact_adapter "$repo_root")"
pi_adapter_dir="$(dirname -- "$pi_adapter")"
opencode_agents_dir="$global_dir/agents"
pi_agents_dir="$pi_agent_dir/agents"
pi_extensions_dir="$pi_agent_dir/extensions"

[ -d "$agent_src_dir" ] || ac_die "source agents directory missing: $agent_src_dir"
[ -d "$skill_src_dir" ] || ac_die "source skills directory missing: $skill_src_dir"
AC_SKILL_NAMES="$(ac_skill_names "$repo_root")"
# Validate the complete source set before creating or replacing destination paths.
for agent_file in $AC_AGENT_FILES; do
  [ -f "$agent_src_dir/$agent_file" ] || ac_die "required agent Markdown file missing: $agent_src_dir/$agent_file"
done
for skill_name in $AC_SKILL_NAMES; do
  [ -f "$skill_src_dir/$skill_name/SKILL.md" ] || ac_die "required skill file missing: $skill_src_dir/$skill_name/SKILL.md"
done
[ -f "$pi_adapter" ] || ac_die "Pi adapter missing: $pi_adapter"
[ -f "$pi_adapter_dir/index.js" ] || ac_die "Pi extension entry missing: $pi_adapter_dir/index.js"
[ -f "$pi_adapter_dir/reviewer-tool-boundary.js" ] || ac_die "Pi extension helper missing: $pi_adapter_dir/reviewer-tool-boundary.js"
command -v node >/dev/null 2>&1 || ac_die "Node.js is required to validate the adapter reviewer catalog before installation"
node - "$repo_root/reviewers.json" $AC_FLOW_REVIEWER_AGENT_FILES <<'NODE'
const fs = require('node:fs');
const [file, ...agents] = process.argv.slice(2);
try {
  const reviewers = JSON.parse(fs.readFileSync(file, 'utf8'));
  const expected = agents.map(name => name.replace(/\.md$/, '')).sort();
  if (!Array.isArray(reviewers) || reviewers.length !== expected.length
      || reviewers.some(name => typeof name !== 'string')
      || [...reviewers].sort().some((name, i) => name !== expected[i])) {
    throw new Error('must contain exactly the canonical flow reviewer names');
  }
} catch (error) {
  console.error(`Error: invalid required reviewer catalog ${file}: ${error.message}`);
  process.exit(1);
}
NODE

move_to_backup() {
  local path="$1" backup; backup="$(ac_backup_path_for "$path")"
  if [ "$dry_run" = true ]; then ac_info "DRY_RUN action=backup path=$path backup=$backup"; else mv -- "$path" "$backup"; ac_info "BACKUP path=$path backup=$backup"; fi
}

ensure_real_dir() {
  local path="$1"
  if [ -e "$path" ] || [ -L "$path" ]; then
    if [ -d "$path" ] && [ ! -L "$path" ]; then return 0; fi
    [ "$force" = true ] || ac_die "conflict at $path; expected a real directory"
    move_to_backup "$path"
  fi
  if [ "$dry_run" = true ]; then ac_info "DIR status=would_create path=$path"; else mkdir -p -- "$path"; ac_info "DIR status=created path=$path"; fi
}

link_target_matches() {
  local dest="$1" expected="$2" raw resolved
  [ -L "$dest" ] || return 1
  raw="$(readlink -- "$dest" 2>/dev/null || true)"; resolved="$(realpath -- "$dest" 2>/dev/null || true)"
  [ "$raw" = "$expected" ] || [ "$resolved" = "$expected" ]
}

remove_owned_legacy_link() {
  local dest="$1" expected="$2" label="$3" raw
  link_target_matches "$dest" "$expected" || return 0
  raw="$(readlink -- "$dest" 2>/dev/null || true)"
  if [ "$dry_run" = true ]; then ac_info "MIGRATE type=$label status=would_remove path=$dest target=$raw"; else rm -- "$dest"; ac_info "MIGRATE type=$label status=removed path=$dest target=$raw"; fi
}

link_one() {
  local src="$1" dest="$2" label="$3" legacy_expected="${4:-}" raw resolved
  if [ -L "$dest" ]; then
    raw="$(readlink -- "$dest" 2>/dev/null || true)"; resolved="$(realpath -- "$dest" 2>/dev/null || true)"
    if [ "$raw" = "$src" ] || [ "$resolved" = "$src" ]; then ac_info "LINK type=$label status=already_correct path=$dest target=$src"; return 0; fi
    if [ -n "$legacy_expected" ] && { [ "$raw" = "$legacy_expected" ] || [ "$resolved" = "$legacy_expected" ]; }; then
      if [ "$dry_run" = true ]; then ac_info "MIGRATE type=$label status=would_replace_legacy path=$dest old_target=$raw new_target=$src"; return 0; fi
      rm -- "$dest"; ac_info "MIGRATE type=$label status=removed_legacy path=$dest target=$raw"
    else
      [ "$force" = true ] || ac_die "conflict at $dest; pass --force to back it up before linking"
      move_to_backup "$dest"
    fi
  elif [ -e "$dest" ]; then
    [ "$force" = true ] || ac_die "conflict at $dest; pass --force to back it up before linking"
    move_to_backup "$dest"
  fi
  if [ "$dry_run" = true ]; then ac_info "LINK type=$label status=would_create path=$dest target=$src"; else ln -s -- "$src" "$dest"; ac_info "LINK type=$label status=created path=$dest target=$src"; fi
}

verify_link() {
  local src="$1" dest="$2" label="$3" resolved
  [ "$dry_run" = true ] && return 0
  [ -L "$dest" ] || ac_die "post-link verification failed for $dest; expected $label symlink"
  resolved="$(realpath -- "$dest" 2>/dev/null || true)"
  [ "$resolved" = "$src" ] || ac_die "post-link verification failed for $dest; resolved=${resolved:-<unresolved>} expected=$src"
}

ensure_real_dir "$global_dir"
ensure_real_dir "$opencode_agents_dir"
ensure_real_dir "$pi_agent_dir"
ensure_real_dir "$pi_agents_dir"
ensure_real_dir "$pi_extensions_dir"
ensure_real_dir "$(dirname -- "$shared_skill_dir")"
ensure_real_dir "$shared_skill_dir"

legacy_pi_extension="$pi_extensions_dir/$AC_PI_ARTIFACT_EXTENSION_LEGACY"
if [ -e "$legacy_pi_extension" ] || [ -L "$legacy_pi_extension" ]; then
  if link_target_matches "$legacy_pi_extension" "$pi_adapter"; then
    remove_owned_legacy_link "$legacy_pi_extension" "$pi_adapter" "PiArtifactExtension"
  else
    [ "$force" = true ] || ac_die "conflict at $legacy_pi_extension; pass --force to back it up before linking"
    move_to_backup "$legacy_pi_extension"
  fi
fi

agent_count=0
for agent_file in $AC_AGENT_FILES; do
  src="$agent_src_dir/$agent_file"; legacy="$repo_root/.opencode/agents/$agent_file"
  [ -f "$src" ] || ac_die "required agent Markdown file missing: $src"
  link_one "$src" "$opencode_agents_dir/$agent_file" "OpenCodeAgent" "$legacy"
  link_one "$src" "$pi_agents_dir/$agent_file" "PiAgent" "$legacy"
  agent_count=$((agent_count + 1))
done

skill_count=0
for skill_name in $AC_SKILL_NAMES; do
  src="$skill_src_dir/$skill_name"; legacy="$repo_root/.agents/skills/$skill_name"
  [ -f "$src/SKILL.md" ] || ac_die "required skill file missing: $src/SKILL.md"
  link_one "$src" "$shared_skill_dir/$skill_name" "SharedSkill" "$legacy"
  skill_count=$((skill_count + 1))
done

link_one "$pi_adapter_dir" "$pi_extensions_dir/$AC_PI_ARTIFACT_EXTENSION" "PiArtifactExtension"

for agent_file in $AC_AGENT_FILES; do
  verify_link "$agent_src_dir/$agent_file" "$opencode_agents_dir/$agent_file" "OpenCode agent"
  verify_link "$agent_src_dir/$agent_file" "$pi_agents_dir/$agent_file" "Pi agent"
done
for skill_name in $AC_SKILL_NAMES; do verify_link "$skill_src_dir/$skill_name" "$shared_skill_dir/$skill_name" "shared skill"; done
verify_link "$pi_adapter_dir" "$pi_extensions_dir/$AC_PI_ARTIFACT_EXTENSION" "Pi artifact extension"

# Reconcile retired names only after the current links have been verified. An
# owned link must target this checkout's same-named source, including when that
# source no longer exists. Foreign links, custom aliases and real files survive.
for candidate in "$opencode_agents_dir/"*.md "$pi_agents_dir/"*.md; do
  [ -L "$candidate" ] || continue
  name="${candidate##*/}"; current=false
  for agent_file in $AC_AGENT_FILES; do
    if [ "$name" = "$agent_file" ]; then current=true; break; fi
  done
  [ "$current" = false ] || continue
  remove_owned_legacy_link "$candidate" "$agent_src_dir/$name" "RetiredAgent"
  remove_owned_legacy_link "$candidate" "$repo_root/.opencode/agents/$name" "RetiredLegacyAgent"
done
for candidate in "$shared_skill_dir/"*; do
  [ -L "$candidate" ] || continue
  name="${candidate##*/}"
  [ ! -f "$skill_src_dir/$name/SKILL.md" ] || continue
  remove_owned_legacy_link "$candidate" "$skill_src_dir/$name" "RetiredSkill"
  remove_owned_legacy_link "$candidate" "$repo_root/.agents/skills/$name" "RetiredLegacySkill"
done
for candidate in "$global_dir/skills/"*; do
  [ -L "$candidate" ] || continue
  name="${candidate##*/}"
  remove_owned_legacy_link "$candidate" "$repo_root/.opencode/skills/$name" "OlderLegacySkill"
done

inspect_legacy_opencode_entry

cat <<NEXT_STEPS
Cookbook integration from canonical sources:
  Source agents:     $agent_src_dir
  Source skills:     $skill_src_dir
  OpenCode agents:   $opencode_agents_dir
  OpenCode plugin:   retired
  Pi agents:         $pi_agents_dir
  Pi extension:      $pi_extensions_dir/$AC_PI_ARTIFACT_EXTENSION
  Shared skills:     $shared_skill_dir

Set AGENTS_COOKBOOK_RUN_DIR to an absolute per-run directory to enable bounded live artifact tools in Pi. Leave it unset for normal full-review-output behavior.

SUMMARY status=pass agents_per_runtime=$agent_count skills=$skill_count adapters=1 mandatory_flow_reviewers=9 dry_run=$dry_run opencode_plugin=retired
NEXT_STEPS

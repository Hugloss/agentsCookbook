#!/usr/bin/env bash
set -euo pipefail

script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"
# shellcheck source=scripts/lib-opencode.sh
. "$script_dir/lib-opencode.sh"

usage() {
  cat <<'USAGE'
Usage: scripts/unlink-pi-local.sh [--dry-run] [--pi-agent-dir DIR]

Remove this checkout's agent, skill, and extension links from one Pi profile.
The default profile follows PI_CODING_AGENT_DIR or ~/.pi/agent.
USAGE
}

dry_run=false
pi_agent_dir=""
while [ "$#" -gt 0 ]; do
  case "$1" in
    -h|--help) usage; exit 0 ;;
    --dry-run) dry_run=true ;;
    --pi-agent-dir) shift; ac_require_directory_arg --pi-agent-dir "${1:-}"; pi_agent_dir="$1" ;;
    *) ac_die "unexpected argument: $1" ;;
  esac
  shift
done

repo_root="$(ac_repo_root_from_script "${BASH_SOURCE[0]}")"
IFS= read -r -d '' pi_agent_dir < <(ac_resolve_pi_agent_dir "$pi_agent_dir" "$PWD") || exit 1
agent_source_dir="$(ac_agent_source_dir "$repo_root")"
skill_source_dir="$(ac_skill_source_dir "$repo_root")"
adapter="$(ac_pi_artifact_adapter "$repo_root")"
agents_dir="$pi_agent_dir/agents"
skills_dir="$pi_agent_dir/skills"
extensions_dir="$pi_agent_dir/extensions"

cleanup_dirs=()
for dir in "$agents_dir" "$skills_dir" "$extensions_dir"; do
  if ! ac_path_has_no_symlinks "$dir"; then
    ac_info "UNLINK type=PiProfile status=preserved path=$dir reason=symlinked_destination"
    continue
  fi
  if [ "$dir" = "$agents_dir" ] && ac_pi_profile_overlaps_opencode "$agents_dir"; then
    ac_info "UNLINK type=PiProfile status=preserved path=$dir reason=opencode_agent_overlap"
    continue
  fi
  ac_check_destination_dir "$dir" "$repo_root"
  cleanup_dirs+=("$dir")
done
for dir in "${cleanup_dirs[@]}"; do
  case "${dir##*/}" in
    agents)
      for candidate in "$dir/"*.md; do
        [ -L "$candidate" ] || continue
        file="${candidate##*/}"
        ac_remove_owned_link "$candidate" "$agent_source_dir/$file" PiAgent "$dry_run"
        ac_remove_owned_link "$candidate" "$repo_root/.opencode/agents/$file" LegacyPiAgent "$dry_run"
      done
      ;;
    skills)
      for candidate in "$dir/"*; do
        [ -L "$candidate" ] || continue
        name="${candidate##*/}"
        ac_remove_owned_link "$candidate" "$skill_source_dir/$name" PiSkill "$dry_run"
        ac_remove_owned_link "$candidate" "$repo_root/.agents/skills/$name" LegacyPiSkill "$dry_run"
      done
      ;;
    extensions)
      ac_remove_owned_link "$dir/$AC_PI_ARTIFACT_EXTENSION" "${adapter%/*}" PiArtifactExtension "$dry_run"
      ac_remove_owned_link "$dir/$AC_PI_ARTIFACT_EXTENSION_LEGACY" "$adapter" LegacyPiArtifactExtension "$dry_run"
      ;;
  esac
done

ac_info "SUMMARY status=pass runtime=pi dry_run=$dry_run"

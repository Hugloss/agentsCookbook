#!/usr/bin/env bash
set -euo pipefail

script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"
. "$script_dir/lib-opencode.sh"

usage() {
  cat <<'USAGE'
Usage: scripts/unlink-opencode-local.sh [--dry-run] [--global-dir DIR] [--reconcile-coordinators]
       scripts/unlink-opencode-local.sh [--dry-run] --shared-skill-dir DIR

Remove this checkout's OpenCode agent links and an exact old plugin entry.
Use --reconcile-coordinators to remove only previously linked Pi coordinators.
Use --shared-skill-dir separately to remove exact older skill links.
USAGE
}

dry_run=false; coordinators_only=false; global_dir_arg=""; shared_skill_dir=""
while [ "$#" -gt 0 ]; do
  case "$1" in
    --help) usage; exit 0 ;;
    --dry-run) dry_run=true ;;
    --reconcile-coordinators) coordinators_only=true ;;
    --global-dir) shift; ac_require_directory_arg --global-dir "${1:-}"; global_dir_arg="$1" ;;
    --shared-skill-dir) shift; ac_require_directory_arg --shared-skill-dir "${1:-}"; shared_skill_dir="$(ac_absolute_path "$1")" ;;
    *) usage >&2; ac_die "unknown option: $1" ;;
  esac
  shift
done

repo_root="$(ac_repo_root_from_script "${BASH_SOURCE[0]}")"
IFS= read -r -d '' pi_dir < <(ac_resolve_pi_agent_dir '' "$PWD") || exit 1
if [ -n "$shared_skill_dir" ]; then
  if [ "$coordinators_only" = true ] || [ -n "$global_dir_arg" ]; then
    ac_die "--shared-skill-dir selects a separate cleanup scope"
  fi
  ac_check_destination_dir "$shared_skill_dir" "$repo_root"
  if ac_paths_overlap "$shared_skill_dir" "$pi_dir/skills"; then
    ac_die "shared cleanup overlaps the Pi skill directory: $pi_dir/skills"
  fi
  for candidate in "$shared_skill_dir/"*; do
    [ -L "$candidate" ] || continue
    name="${candidate##*/}"
    for source_dir in skills .agents/skills .opencode/skills; do
      ac_remove_owned_link "$candidate" "$repo_root/$source_dir/$name" SharedSkill "$dry_run"
    done
  done
  ac_info "SUMMARY status=pass scope=shared_skills dry_run=$dry_run"
  exit 0
fi

if [ -n "$global_dir_arg" ]; then
  global_dir="$(ac_absolute_path "$global_dir_arg")"
else
  global_dir="$(ac_default_global_dir)" || ac_die "HOME is not set"
fi
entry="$global_dir/plugins/$AC_LEGACY_OPENCODE_ARTIFACT_PLUGIN"
remove_plugin=false
if [ "$coordinators_only" = false ] && ac_path_has_no_symlinks "$global_dir/plugins"; then
  if [ -f "$entry" ] && [ ! -L "$entry" ]; then
    command -v node >/dev/null 2>&1 || ac_die "Node.js is required to verify legacy OpenCode entry ownership"
  fi
  if ac_legacy_opencode_entry_matches "$entry" "$repo_root"; then remove_plugin=true; fi
fi

for directory in agents agent mode modes; do
  agent_dir="$global_dir/$directory"
  if ! ac_path_has_no_symlinks "$agent_dir"; then
    ac_info "UNLINK type=OpenCodeAgent status=preserved path=$agent_dir reason=symlinked_destination"
    continue
  fi
  [ -d "$agent_dir" ] || continue
  if ac_paths_overlap "$agent_dir" "$pi_dir/agents"; then
    ac_info "UNLINK type=OpenCodeAgent status=preserved path=$agent_dir reason=pi_agent_overlap"
    continue
  fi
  ac_check_destination_dir "$agent_dir" "$repo_root"
  if [ "$coordinators_only" = true ]; then
    for name in $AC_PRIMARY_AGENT_FILES; do
      ac_remove_owned_link "$agent_dir/$name" "$repo_root/agents/$name" OpenCodeCoordinator "$dry_run"
      ac_remove_owned_link "$agent_dir/$name" "$repo_root/.opencode/agents/$name" OpenCodeCoordinator "$dry_run"
    done
  else
    for candidate in "$agent_dir/"*.md; do
      [ -L "$candidate" ] || continue
      name="${candidate##*/}"
      ac_remove_owned_link "$candidate" "$repo_root/agents/$name" OpenCodeAgent "$dry_run"
      ac_remove_owned_link "$candidate" "$repo_root/.opencode/agents/$name" OpenCodeAgent "$dry_run"
    done
  fi
done
if [ "$remove_plugin" = true ] && ac_legacy_opencode_entry_matches "$entry" "$repo_root"; then
  if [ "$dry_run" = true ]; then
    ac_info "UNLINK type=OpenCodeArtifactEntry status=would_remove path=$entry"
  else
    rm -- "$entry"
    ac_info "UNLINK type=OpenCodeArtifactEntry status=removed path=$entry"
  fi
fi
ac_info "SUMMARY status=pass runtime=opencode dry_run=$dry_run"

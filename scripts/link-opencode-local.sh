#!/usr/bin/env bash
set -euo pipefail

script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"
. "$script_dir/lib-opencode.sh"

usage() {
  cat <<'USAGE'
Usage: scripts/link-opencode-local.sh [--dry-run] [--global-dir DIR]
       scripts/link-opencode-local.sh --reconcile-opencode-v2 [--dry-run] [--global-dir DIR]

Link the optional OpenCode reviewer wrappers. Configure skills in OpenCode's
native settings. Use scripts/link-pi-local.sh to install the Pi integration.
Use --reconcile-opencode-v2 to archive this checkout's exact retired plugin.
USAGE
}

dry_run=false; archive=false; global_dir_arg=""
while [ "$#" -gt 0 ]; do
  case "$1" in
    --help) usage; exit 0 ;;
    --dry-run) dry_run=true ;;
    --reconcile-opencode-v2) archive=true ;;
    --global-dir) shift; ac_require_directory_arg --global-dir "${1:-}"; global_dir_arg="$1" ;;
    *) usage >&2; ac_die "unknown option: $1" ;;
  esac
  shift
done

repo_root="$(ac_repo_root_from_script "${BASH_SOURCE[0]}")"
if [ -n "$global_dir_arg" ]; then
  global_dir="$(ac_absolute_path "$global_dir_arg")"
else
  global_dir="$(ac_default_global_dir)" || ac_die "HOME is not set"
fi

if [ "$archive" = true ]; then
  plugins_dir="$global_dir/plugins"
  entry="$plugins_dir/$AC_LEGACY_OPENCODE_ARTIFACT_PLUGIN"
  if ! ac_path_has_no_symlinks "$plugins_dir"; then
    ac_info "ENTRY type=OpenCodeArtifactPlugin status=preserved path=$plugins_dir reason=symlinked_destination"
    exit 0
  fi
  ac_check_destination_dir "$plugins_dir" "$repo_root"
  if [ ! -e "$entry" ] && [ ! -L "$entry" ]; then
    ac_info "ENTRY type=OpenCodeArtifactPlugin status=absent path=$entry"
    exit 0
  fi
  if [ -f "$entry" ] && [ ! -L "$entry" ]; then
    command -v node >/dev/null 2>&1 || ac_die "Node.js is required to verify legacy OpenCode entry ownership"
  fi
  if ! ac_legacy_opencode_entry_matches "$entry" "$repo_root"; then
    ac_info "ENTRY type=OpenCodeArtifactPlugin status=preserved path=$entry reason=ownership_not_verified"
    exit 0
  fi
  backup="$(ac_backup_path_for "$global_dir/$AC_LEGACY_OPENCODE_ARTIFACT_PLUGIN")"
  if [ "$dry_run" = true ]; then
    ac_info "ENTRY type=OpenCodeArtifactPlugin status=would_archive path=$entry backup=$backup"
    exit 0
  fi
  mv -nT -- "$entry" "$backup"
  if [ -e "$entry" ] || [ -L "$entry" ]; then ac_die "could not archive $entry"; fi
  ac_info "ENTRY type=OpenCodeArtifactPlugin status=archived path=$entry backup=$backup"
  exit 0
fi

agent_dir="$global_dir/agents"
ac_check_destination_dir "$agent_dir" "$repo_root"
IFS= read -r -d '' pi_dir < <(ac_resolve_pi_agent_dir '' "$PWD") || exit 1
if ac_pi_discovery_overlaps "$pi_dir/agents" "$global_dir"; then
  ac_die "OpenCode and Pi require separate agent directories: $global_dir and $pi_dir/agents"
fi

for agent in $AC_OPENCODE_AGENT_FILES; do
  ac_check_install_link "$repo_root/agents/$agent" "$agent_dir/$agent" "$repo_root/.opencode/agents/$agent"
done
if [ "$dry_run" = false ]; then mkdir -p -- "$agent_dir"; fi
for agent in $AC_OPENCODE_AGENT_FILES; do
  ac_install_link "$repo_root/agents/$agent" "$agent_dir/$agent" OpenCodeReviewer "$dry_run" "$repo_root/.opencode/agents/$agent"
done
ac_info "SUMMARY status=pass runtime=opencode dry_run=$dry_run"

#!/usr/bin/env bash
set -euo pipefail

script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"
# shellcheck source=scripts/lib-opencode.sh
. "$script_dir/lib-opencode.sh"

usage() {
  cat <<'USAGE'
Usage: scripts/link-pi-local.sh [--dry-run] [--pi-agent-dir DIR]

Link canonical agents, skills, and the review-artifact extension in one Pi
profile. The default profile follows PI_CODING_AGENT_DIR or ~/.pi/agent.
Conflicting files and foreign links are preserved.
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
adapter_dir="${adapter%/*}"
agents_dir="$pi_agent_dir/agents"
skills_dir="$pi_agent_dir/skills"
extensions_dir="$pi_agent_dir/extensions"
extension="$extensions_dir/$AC_PI_ARTIFACT_EXTENSION"
legacy_extension="$extensions_dir/$AC_PI_ARTIFACT_EXTENSION_LEGACY"

[ -d "$skill_source_dir" ] || ac_die "source skills directory missing: $skill_source_dir"
skill_names="$(ac_skill_names "$repo_root")"
[ -n "$skill_names" ] || ac_die "no canonical skills found in $skill_source_dir"
for file in index.js review-artifact.js reviewer-tool-boundary.js; do
  [ -f "$adapter_dir/$file" ] || ac_die "Pi extension source missing: $adapter_dir/$file"
done
command -v node >/dev/null 2>&1 || ac_die "Node.js is required to validate the Pi reviewer catalog"
node - "$repo_root/reviewers.json" $AC_FLOW_REVIEWER_AGENT_FILES <<'NODE'
const fs = require('node:fs');
const [file, ...agentFiles] = process.argv.slice(2);
try {
  const reviewers = JSON.parse(fs.readFileSync(file, 'utf8'));
  const expected = agentFiles.map(name => name.replace(/\.md$/, '')).sort();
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

for dir in "$agents_dir" "$skills_dir" "$extensions_dir"; do
  ac_check_destination_dir "$dir" "$repo_root"
done
if ac_pi_profile_overlaps_opencode "$agents_dir"; then
  ac_die "OpenCode and Pi require separate agent directories: $agents_dir"
fi
for file in $AC_AGENT_FILES; do
  [ -f "$agent_source_dir/$file" ] || ac_die "required agent Markdown file missing: $agent_source_dir/$file"
  ac_check_install_link "$agent_source_dir/$file" "$agents_dir/$file" "$repo_root/.opencode/agents/$file"
done
for name in $skill_names; do
  [ -f "$skill_source_dir/$name/SKILL.md" ] || ac_die "required skill file missing: $skill_source_dir/$name/SKILL.md"
  ac_check_install_link "$skill_source_dir/$name" "$skills_dir/$name" "$repo_root/.agents/skills/$name"
done
ac_check_install_link "$adapter_dir" "$extension"
if [ -e "$legacy_extension" ] || [ -L "$legacy_extension" ]; then
  ac_link_target_matches "$legacy_extension" "$adapter" ||
    ac_die "conflict at $legacy_extension; expected this checkout's legacy Pi extension link"
fi

if [ "$dry_run" = false ]; then mkdir -p -- "$agents_dir" "$skills_dir" "$extensions_dir"; fi
agent_count=0
for file in $AC_AGENT_FILES; do
  ac_install_link "$agent_source_dir/$file" "$agents_dir/$file" PiAgent "$dry_run" "$repo_root/.opencode/agents/$file"
  agent_count=$((agent_count + 1))
done
skill_count=0
for name in $skill_names; do
  ac_install_link "$skill_source_dir/$name" "$skills_dir/$name" PiSkill "$dry_run" "$repo_root/.agents/skills/$name"
  skill_count=$((skill_count + 1))
done
ac_install_link "$adapter_dir" "$extension" PiArtifactExtension "$dry_run"
if [ "$dry_run" = false ]; then
  for file in index.js review-artifact.js reviewer-tool-boundary.js; do
    [ -f "$extension/$file" ] || ac_die "installed Pi extension file missing: $extension/$file"
  done
fi
ac_remove_owned_link "$legacy_extension" "$adapter" LegacyPiArtifactExtension "$dry_run"

for candidate in "$agents_dir/"*.md; do
  [ -L "$candidate" ] || continue
  file="${candidate##*/}"
  [[ "$AC_AGENT_FILES" != *$'\n'"$file"$'\n'* ]] || continue
  ac_remove_owned_link "$candidate" "$agent_source_dir/$file" RetiredPiAgent "$dry_run"
  ac_remove_owned_link "$candidate" "$repo_root/.opencode/agents/$file" RetiredPiAgent "$dry_run"
done
for candidate in "$skills_dir/"*; do
  [ -L "$candidate" ] || continue
  name="${candidate##*/}"
  [ ! -f "$skill_source_dir/$name/SKILL.md" ] || continue
  ac_remove_owned_link "$candidate" "$skill_source_dir/$name" RetiredPiSkill "$dry_run"
  ac_remove_owned_link "$candidate" "$repo_root/.agents/skills/$name" RetiredPiSkill "$dry_run"
done

ac_info "SUMMARY status=pass runtime=pi agents=$agent_count skills=$skill_count adapters=1 dry_run=$dry_run"

#!/usr/bin/env bash
set -euo pipefail

script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"
repo_root="$(cd -- "$script_dir/.." && pwd -P)"
# shellcheck source=scripts/lib-opencode.sh
. "$script_dir/lib-opencode.sh"
AC_SKILL_NAMES="$(ac_skill_names "$repo_root")"

pass() { printf 'SMOKE name=%s status=pass %s\n' "$1" "${2:-}"; }
fail() { printf 'SMOKE name=%s status=fail %s\n' "$1" "${2:-}" >&2; exit 1; }
assert_link() {
  local name="$1" candidate="$2" expected="$3" resolved
  [ -L "$candidate" ] || fail "$name" "missing=$candidate"
  resolved="$(realpath -- "$candidate" 2>/dev/null || true)"
  [ "$resolved" = "$expected" ] || fail "$name" "resolved=${resolved:-<unresolved>} expected=$expected"
  pass "$name"
}

temp_root="$(mktemp -d "${TMPDIR:-/tmp}/agents-cookbook-smoke.XXXXXX")"
cleanup() { rm -rf "$temp_root"; }
trap cleanup EXIT

global_dir="$temp_root/global opencode"; pi_dir="$temp_root/pi agent"; skills_dir="$temp_root/shared skills"; target_dir="$temp_root/target repo"
mkdir -p "$target_dir" "$global_dir/agents" "$global_dir/plugins" "$skills_dir" "$temp_root/bin"
printf '#!/bin/sh\n[ "$1" = --version ] || exit 2\nprintf "1.19.5\\n"\n' >"$temp_root/bin/opencode"
chmod +x "$temp_root/bin/opencode"

install_with_opencode_v1() {
  local selected_config="$1"; shift
  PATH="$temp_root/bin:$PATH" OPENCODE_CONFIG_DIR="$selected_config" \
    "$repo_root/scripts/link-opencode-local.sh" --global-dir "$selected_config" "$@"
}

ln -s "$repo_root/.opencode/agents/ping-pong-plan.md" "$global_dir/agents/ping-pong-plan.md"
ln -s "$repo_root/.agents/skills/plan-gap-scout" "$skills_dir/plan-gap-scout"
ln -s "$repo_root/adapters/opencode/review-artifact.js" "$global_dir/plugins/$AC_OPENCODE_ARTIFACT_PLUGIN"
mkdir -p "$pi_dir/extensions"
ln -s "$repo_root/adapters/pi/review-artifact.js" "$pi_dir/extensions/$AC_PI_ARTIFACT_EXTENSION_LEGACY"
install_with_opencode_v1 "$global_dir" --dry-run --pi-agent-dir "$pi_dir" --shared-skill-dir "$skills_dir" >/dev/null
[ -L "$pi_dir/extensions/$AC_PI_ARTIFACT_EXTENSION_LEGACY" ] || fail dry_run_preserves_legacy_pi_extension
[ -L "$global_dir/plugins/$AC_OPENCODE_ARTIFACT_PLUGIN" ] || fail dry_run_preserves_legacy_opencode_plugin
pass link_dry_run
install_with_opencode_v1 "$global_dir" --pi-agent-dir "$pi_dir" --shared-skill-dir "$skills_dir" >/dev/null

assert_link opencode_primary "$global_dir/agents/ping-pong-plan.md" "$repo_root/agents/ping-pong-plan.md"
assert_link opencode_reviewer "$global_dir/agents/plan-coverage-reviewer.md" "$repo_root/agents/plan-coverage-reviewer.md"
assert_link opencode_performance_reviewer "$global_dir/agents/code-performance-optimization-auditor.md" "$repo_root/agents/code-performance-optimization-auditor.md"
assert_link pi_primary "$pi_dir/agents/ping-ping-build.md" "$repo_root/agents/ping-ping-build.md"
assert_link pi_reviewer "$pi_dir/agents/plan-contract-checker.md" "$repo_root/agents/plan-contract-checker.md"
assert_link shared_skill "$skills_dir/plan-gap-scout" "$repo_root/skills/plan-gap-scout"
assert_link alternative_route_skill "$skills_dir/alternative-route-challenge" "$repo_root/skills/alternative-route-challenge"
assert_link performance_skill "$skills_dir/code-performance-optimization-audit" "$repo_root/skills/code-performance-optimization-audit"
ac_opencode_artifact_entry_matches "$global_dir/plugins/$AC_OPENCODE_ARTIFACT_PLUGIN" "$repo_root/adapters/opencode/review-artifact.js" || fail opencode_artifact_native_entry
pass opencode_artifact_native_entry
assert_link pi_artifact_extension "$pi_dir/extensions/$AC_PI_ARTIFACT_EXTENSION" "$repo_root/adapters/pi"
[ -f "$pi_dir/extensions/$AC_PI_ARTIFACT_EXTENSION/index.js" ] || fail pi_extension_entry_missing
[ -f "$pi_dir/extensions/$AC_PI_ARTIFACT_EXTENSION/reviewer-tool-boundary.js" ] || fail pi_extension_helper_missing
[ ! -e "$pi_dir/extensions/$AC_PI_ARTIFACT_EXTENSION_LEGACY" ] && [ ! -L "$pi_dir/extensions/$AC_PI_ARTIFACT_EXTENSION_LEGACY" ] || fail pi_legacy_extension_not_migrated
pass pi_extension_directory_complete

PATH="$temp_root/bin:$PATH" OPENCODE_CONFIG_DIR="$global_dir" \
  "$repo_root/scripts/preflight-opencode-ping-pong.sh" --quick --global-dir "$global_dir" --shared-skill-dir "$skills_dir" "$target_dir" >/dev/null
pass opencode_quick_preflight

# Regression: catch new numeric model-context requirements, not just the old
# 98k values. Scope to canonical prompt/protocol sources; documentation may
# legitimately describe example host configurations and historical experiments.
# This is a focused guard, not a second model-context admission mechanism.
fixed_model_context_pattern='(model[[:space:]_-]+(context|maximum|max|ceiling|window)|(max|maximum)[[:space:]_-]+context|context[[:space:]_-]+(window|size|length|limit|ceiling|maximum|max|budget|target|reserve)|tokens?[[:space:]_-]+(budget|limit|window|reserve)|(normal|workflow)[[:space:]_-]+(working[[:space:]_-]+)?target|limit[.]context).{0,85}[[:space:]:=<>|~-]+([0-9]{3,}([,0-9]*|[kKmM]?)|[0-9]{1,3}[kKmM])|([0-9]{3,}([,0-9]*|[kKmM]?)|[0-9]{1,3}[kKmM])([[:space:]]+tokens?)?([[:space:]]+of)?[[:space:]]+context([[:space:]]+(window|size|length|limit|capacity))?|context[[:space:]]*[:=][[:space:]]*([0-9]{3,}([,0-9]*|[kKmM]?)|[0-9]{1,3}[kKmM])'
for example in \
  'model maximum: 32768 tokens' \
  'Context window: 128k tokens' \
  'normal working target: 12000 tokens' \
  'limit.context: 131072' \
  'Require at least 32k context for every agent' \
  'The agent must have 65536 tokens of context' \
  'Set a 128k context window for all reviewers' \
  'context: 8192' \
  'context=32768' \
  '| Context window | 131072 |' \
  '| Model maximum | 32768 |'; do
  if ! printf '%s\n' "$example" | grep -Eqi "$fixed_model_context_pattern"; then fail context_guard_missed_numeric_fixture; fi
done
for example in \
  'Artifact receipt maximum: 1200 characters' \
  'The model provider may select any context window' \
  'Use a window of 8 files for verification' \
  '| Artifact receipt bytes | 1200 |'; do
  if printf '%s\n' "$example" | grep -Eqi "$fixed_model_context_pattern"; then fail context_guard_rejected_non_context_fixture; fi
done
if grep -REiq "$fixed_model_context_pattern" "$repo_root/agents" "$repo_root/flows" "$repo_root/protocols" "$repo_root/skills"; then
  fail numeric_model_context_in_canonical_prompt
fi
# Preflight checks flow/adapters, never model-window text or token arithmetic.
if grep -Eq 'context_([0-9]+k|discipline)=true|grep[[:space:]][^;]*context[[:space:]_-]*(window|size|limit|ceiling)' "$repo_root/scripts/preflight-opencode-ping-pong.sh"; then
  fail context_profile_gate_in_preflight
fi
pass runtime_owned_model_context

# The latest pi-open-agents changes permission inheritance. Keep the verified
# integration explicit; an unbounded minimum version is not a compatibility gate.
mkdir -p "$pi_dir/npm/node_modules/pi-open-agents"
printf '{"name":"pi-open-agents","version":"0.1.26"}\n' >"$pi_dir/npm/node_modules/pi-open-agents/package.json"
printf '{"packages":["npm:pi-open-agents@0.1.26"]}\n' >"$pi_dir/settings.json"
printf '#!/usr/bin/env bash\nprintf "pi 1.4.0\\n"\n' >"$temp_root/bin/pi"; chmod +x "$temp_root/bin/pi"
PATH="$temp_root/bin:$PATH" "$repo_root/scripts/preflight-pi-ping-pong.sh" --pi-agent-dir "$pi_dir" --shared-skill-dir "$skills_dir" "$target_dir" >/dev/null
pass pi_preflight_verified_plugin

ln -s "$repo_root/adapters/pi/review-artifact.js" "$pi_dir/extensions/$AC_PI_ARTIFACT_EXTENSION_LEGACY"
if PATH="$temp_root/bin:$PATH" "$repo_root/scripts/preflight-pi-ping-pong.sh" --pi-agent-dir "$pi_dir" --shared-skill-dir "$skills_dir" "$target_dir" >/dev/null 2>&1; then fail pi_preflight_accepts_duplicate_legacy_extension; fi
pass pi_preflight_rejects_duplicate_legacy_extension
install_with_opencode_v1 "$global_dir" --pi-agent-dir "$pi_dir" --shared-skill-dir "$skills_dir" >/dev/null

install_with_opencode_v1 "$global_dir" --pi-agent-dir "$pi_dir" --shared-skill-dir "$skills_dir" | grep 'status=already_correct' >/dev/null
pass link_idempotent

printf 'unrelated extension\n' >"$pi_dir/extensions/$AC_PI_ARTIFACT_EXTENSION_LEGACY"
if install_with_opencode_v1 "$global_dir" --pi-agent-dir "$pi_dir" --shared-skill-dir "$skills_dir" >/dev/null 2>&1; then fail pi_legacy_conflict_without_force; fi
install_with_opencode_v1 "$global_dir" --force --pi-agent-dir "$pi_dir" --shared-skill-dir "$skills_dir" >/dev/null
find "$pi_dir/extensions" -name "$AC_PI_ARTIFACT_EXTENSION_LEGACY.agents-cookbook-backup-*" -print -quit | grep . >/dev/null || fail pi_legacy_force_backup
pass pi_legacy_conflict_preserved

force_dir="$temp_root/force"; mkdir -p "$force_dir/agents"; printf 'conflict\n' >"$force_dir/agents/ping-pong-plan.md"
if install_with_opencode_v1 "$force_dir" --pi-agent-dir "$temp_root/force-pi" --shared-skill-dir "$temp_root/force-skills" >/dev/null 2>&1; then fail conflict_without_force; fi
pass conflict_without_force
install_with_opencode_v1 "$force_dir" --force --pi-agent-dir "$temp_root/force-pi" --shared-skill-dir "$temp_root/force-skills" >/dev/null
find "$force_dir/agents" -name 'ping-pong-plan.md.agents-cookbook-backup-*' -print -quit | grep . >/dev/null
pass force_backup

expected_skill_count="$(printf '%s\n' $AC_SKILL_NAMES | sed '/^$/d' | wc -l)"
[ "$(printf '%s\n' $AC_AGENT_FILES | sed '/^$/d' | wc -l)" -eq 12 ] || fail agent_registry_count
[ "$expected_skill_count" -gt 0 ] || fail skill_registry_empty
[ "$(printf '%s\n' $AC_FLOW_REVIEWER_AGENT_FILES | sed '/^$/d' | wc -l)" -eq 9 ] || fail flow_reviewer_count
printf '%s\n' $AC_FLOW_REVIEWER_AGENT_FILES | grep -qx 'code-performance-optimization-auditor.md' || fail performance_reviewer_missing_from_flow_gate
pass registry_boundaries

# The reviewer-to-skill map has no model authority: operators can configure
# each reviewer model in the selected host without changing this registry.
while read -r reviewer skill extra; do
  [ -n "$reviewer" ] || continue
  [ -n "$skill" ] && [ -z "$extra" ] || fail reviewer_skill_map_contains_model_alias
done <<EOF
$AC_FLOW_REVIEWER_SKILL_MAP
EOF
if grep -Fq '^model: $model$' "$repo_root/scripts/preflight-opencode-ping-pong.sh"; then
  fail preflight_pins_reviewer_model_alias
fi
pass operator_owned_model_selection

for adapter in "$repo_root/adapters/opencode/review-artifact.js" "$repo_root/adapters/pi/review-artifact.js"; do
  grep -Fq 'AGENTS_COOKBOOK_RUN_DIR' "$adapter" || fail artifact_adapter_env "file=$adapter"
  grep -Fq 'flag: "wx"' "$adapter" || fail artifact_adapter_no_overwrite "file=$adapter"
  ! grep -Eq 'path:[[:space:]]*(Type\.|tool\.schema)' "$adapter" || fail artifact_adapter_arbitrary_path "file=$adapter"
done
pass artifact_adapter_static_safety

pi_trace="$temp_root/pi-trace.jsonl"; opencode_trace="$temp_root/opencode-export.json"; pi_artifacts="$temp_root/pi-artifacts"; opencode_artifacts="$temp_root/opencode-artifacts"
node - "$pi_trace" "$opencode_trace" <<'NODE'
const fs=require('fs');const [piPath,ocPath]=process.argv.slice(2);
const pi=[{type:'session',version:3,id:'session-artifacts',cwd:'/repo'},{type:'message',id:'u1',parentId:null,message:{role:'user',content:[{type:'text',text:'Review this plan.'}]}},{type:'message',id:'a1',parentId:'u1',message:{role:'assistant',content:[{type:'toolCall',id:'call-1',name:'subagent',arguments:{agent:'plan-coverage-reviewer',task:'review'}}]}},{type:'message',id:'r1',parentId:'a1',message:{role:'toolResult',toolCallId:'call-1',toolName:'subagent',isError:false,content:[{type:'text',text:'review complete'}],details:{agent:'plan-coverage-reviewer',status:'done',output:'# Coverage Design Review\n\n## Meaningful Coverage Gaps\n\nOne realistic gap.'}}},{type:'message',id:'a2',parentId:'r1',message:{role:'assistant',content:[{type:'toolCall',id:'call-2',name:'subagent',arguments:{agent:'plan-red-team-gate',task:'review'}}]}},{type:'message',id:'r2',parentId:'a2',message:{role:'toolResult',toolCallId:'call-2',toolName:'subagent',isError:true,content:[{type:'text',text:'model unavailable'}],details:{agent:'plan-red-team-gate',status:'error',output:''}}}];
fs.writeFileSync(piPath,`${pi.map(JSON.stringify).join('\n')}\n`);
const oc={info:{id:'session-opencode-artifacts'},messages:[{info:{id:'msg-1',sessionID:'session-opencode-artifacts',role:'assistant'},parts:[{type:'tool',tool:'task',id:'task-1',messageID:'msg-1',sessionID:'session-opencode-artifacts',callID:'call-1',state:{status:'completed',input:{subagent_type:'plan-fact-auditor'},output:'# Fact Audit Report\n\n## Fact Audit Verdict\n\nPass'}}]}]};fs.writeFileSync(ocPath,`${JSON.stringify(oc)}\n`);
NODE
node "$repo_root/scripts/export-review-artifacts.js" --runtime pi --input "$pi_trace" --out "$pi_artifacts" --run-id smoke-pi --subject-id plan-v2 --subject-revision 2 >/dev/null
node "$repo_root/scripts/export-review-artifacts.js" --runtime opencode --input "$opencode_trace" --out "$opencode_artifacts" --run-id smoke-opencode >/dev/null
node - "$pi_artifacts" "$opencode_artifacts" <<'NODE'
const fs=require('fs'),path=require('path');const [piDir,ocDir]=process.argv.slice(2);const pi=JSON.parse(fs.readFileSync(path.join(piDir,'manifest.json'),'utf8')),oc=JSON.parse(fs.readFileSync(path.join(ocDir,'manifest.json'),'utf8'));if(pi.counts.total!==2||pi.counts.succeeded!==1||pi.counts.failed!==1)process.exit(1);if(pi.subject.id!=='plan-v2'||pi.subject.revision!=='2')process.exit(1);const receipt=JSON.parse(fs.readFileSync(path.join(piDir,pi.reviewers[0].receipt),'utf8'));if(!receipt.output_sha256||receipt.reviewer!=='plan-coverage-reviewer'||!receipt.headings.includes('Coverage Design Review'))process.exit(1);if(oc.counts.total!==1||oc.counts.succeeded!==1||oc.reviewers[0].reviewer!=='plan-fact-auditor')process.exit(1);
NODE
pass review_artifact_export

node "$repo_root/scripts/smoke-opencode-runtime.mjs"
pass opencode_runtime_contract_regressions

for script in "$repo_root"/scripts/*.sh; do bash -n "$script"; done
node --check "$repo_root/scripts/check-pi-session.js"
node --check "$repo_root/scripts/export-review-artifacts.js"
node --check "$repo_root/scripts/smoke-opencode-runtime.mjs"
node --check "$repo_root/adapters/opencode/review-artifact.js"
node --check "$repo_root/adapters/pi/index.js"
node --check "$repo_root/adapters/pi/review-artifact.js"
node --check "$repo_root/adapters/pi/reviewer-tool-boundary.js"
pass script_syntax

rm -- "$global_dir/agents/ping-pong-plan.md"; printf 'user file\n' >"$global_dir/agents/ping-pong-plan.md"; ln -s "$temp_root" "$global_dir/agents/unrelated.md"
"$repo_root/scripts/unlink-opencode-local.sh" --global-dir "$global_dir" --pi-agent-dir "$pi_dir" --shared-skill-dir "$skills_dir" >/dev/null
[ -f "$global_dir/agents/ping-pong-plan.md" ] || fail unlink_preserves_real_file
[ -L "$global_dir/agents/unrelated.md" ] || fail unlink_preserves_unrelated_link
[ ! -e "$pi_dir/agents/plan-contract-checker.md" ] && [ ! -L "$pi_dir/agents/plan-contract-checker.md" ] || fail unlink_removes_pi_agent
[ ! -e "$skills_dir/plan-gap-scout" ] && [ ! -L "$skills_dir/plan-gap-scout" ] || fail unlink_removes_shared_skill
[ ! -e "$skills_dir/alternative-route-challenge" ] && [ ! -L "$skills_dir/alternative-route-challenge" ] || fail unlink_removes_alternative_skill
[ ! -e "$global_dir/plugins/$AC_OPENCODE_ARTIFACT_PLUGIN" ] && [ ! -L "$global_dir/plugins/$AC_OPENCODE_ARTIFACT_PLUGIN" ] || fail unlink_removes_opencode_adapter
[ ! -e "$pi_dir/extensions/$AC_PI_ARTIFACT_EXTENSION" ] && [ ! -L "$pi_dir/extensions/$AC_PI_ARTIFACT_EXTENSION" ] || fail unlink_removes_pi_adapter
[ ! -e "$pi_dir/extensions/$AC_PI_ARTIFACT_EXTENSION_LEGACY" ] && [ ! -L "$pi_dir/extensions/$AC_PI_ARTIFACT_EXTENSION_LEGACY" ] || fail unlink_removes_legacy_pi_adapter
pass unlink_safe

printf 'SUMMARY status=pass agents=12 skills=%s adapters=2 mandatory_flow_reviewers=9\n' "$expected_skill_count"

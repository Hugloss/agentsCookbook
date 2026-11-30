# OpenCode's native CLI owns installation and configuration. These helpers
# select the cookbook adapter contract before using version-specific APIs.

ac_probe_opencode_version() {
  local output
  AC_OPENCODE_VERSION=
  AC_OPENCODE_MAJOR=
  AC_OPENCODE_PROBE_ERROR=
  if ! command -v opencode >/dev/null 2>&1; then
    AC_OPENCODE_PLUGIN_REASON=opencode_cli_unavailable
    AC_OPENCODE_PROBE_ERROR='OpenCode CLI is unavailable; install/select OpenCode 1.x for this adapter.'
    return 1
  fi
  if ! output="$(opencode --version 2>&1)"; then
    AC_OPENCODE_PLUGIN_REASON=opencode_version_probe_failed
    AC_OPENCODE_PROBE_ERROR="Could not read the selected OpenCode CLI version: $output"
    return 1
  fi
  output="${output%$'\r'}"
  if [[ ! "$output" =~ ^(opencode[[:space:]]+)?v?([0-9]+)\.([0-9]+)\.([0-9]+)([-+][A-Za-z0-9.+-]+)?$ ]]; then
    AC_OPENCODE_PLUGIN_REASON=opencode_version_unrecognized
    AC_OPENCODE_PROBE_ERROR="Unrecognized OpenCode version output: $output. Cannot select a supported adapter contract."
    return 1
  fi
  AC_OPENCODE_MAJOR="${BASH_REMATCH[2]}"
  AC_OPENCODE_VERSION="${BASH_REMATCH[2]}.${BASH_REMATCH[3]}.${BASH_REMATCH[4]}${BASH_REMATCH[5]}"
  AC_OPENCODE_PLUGIN_REASON=
}

ac_require_opencode_v1() {
  if ! ac_probe_opencode_version; then
    printf '%s\n' "$AC_OPENCODE_PROBE_ERROR" >&2
    return 1
  fi
  if [[ "$AC_OPENCODE_MAJOR" != 1 ]]; then
    printf 'OpenCode %s is unsupported by this cookbook runtime adapter. It uses the OpenCode 1.x plugin, debug-agent and session-export contracts. OpenCode 2 requires a plugin/API migration; select a separate 1.x installation for this flow or use canonical skills directly. See adapters/opencode/README.md.\n' "$AC_OPENCODE_VERSION" >&2
    return 1
  fi
}

ac_opencode_destination_matches_cli() {
  local destination default_dir dir resolved
  destination="$(realpath -m -- "$1")" || return 1
  default_dir="$(ac_default_global_dir || true)"
  for dir in "$default_dir" "${OPENCODE_CONFIG_DIR:-}"; do
    [[ "$dir" = /* ]] || continue
    resolved="$(realpath -m -- "$dir")" || continue
    [[ "$destination" = "$resolved" ]] && return 0
  done
  return 1
}

ac_select_opencode_plugin() {
  ac_probe_opencode_version || return 1
  if [[ "$AC_OPENCODE_MAJOR" != 1 ]]; then
    AC_OPENCODE_PLUGIN_REASON=unsupported_opencode_version
    return 1
  fi
  if ! ac_opencode_destination_matches_cli "$1"; then
    AC_OPENCODE_PLUGIN_REASON=unverified_config_directory
    return 1
  fi
}

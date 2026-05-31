#!/usr/bin/env bash
# install-pack.sh — Install a Skill Market pack into a Claude Code project.
#
# Usage:
#   install-pack.sh <pack-dir> <target-project-dir> [--dry-run] [--force]
#
# Behavior:
#   - Validates the pack has a v1.0 pack.yaml.
#   - Reads install.claude-code.files from the manifest.
#   - Copies each agent file into <target>/.claude/agents/.
#   - Prompts before overwriting existing files (unless --force).
#   - Writes an install log to <target>/.skill-market/installed/<pack-id>.log
#     so the install can be reversed by deleting the listed files.
#
# Exit codes:
#   0  success
#   1  usage / arg error
#   2  pack invalid
#   3  target invalid
#   4  install failed

set -euo pipefail

# ──────────────────────────────────────────────────────────────────────
# Args
# ──────────────────────────────────────────────────────────────────────

usage() {
  cat <<EOF
Usage: $(basename "$0") <pack-dir> <target-project-dir> [options]

Arguments:
  <pack-dir>             Path to a Skill Market pack (folder containing pack.yaml).
  <target-project-dir>   Path to the Claude Code project (or export target) to install into.

Options:
  --platform <id>        Which platform variant to install. Default: claude-code.
                         Other supported values are declared in the pack's install.* block
                         (e.g. 'gpt' for Custom GPT exports).
  --dry-run              Print what would be done; don't write anything.
  --force                Overwrite existing destination files without prompting.
  --skip-validate        Skip the pre-install validation step. Use only when you
                         have just validated the pack yourself.
  -h, --help             Show this help.

Examples:
  $(basename "$0") packs/ml-research-assistant ~/my-research-project
  $(basename "$0") packs/code-review-assistant ~/my-app --platform gpt
EOF
}

DRY_RUN=0
FORCE=0
SKIP_VALIDATE=0
PLATFORM="claude-code"
POSITIONAL=()

while [[ $# -gt 0 ]]; do
  case "$1" in
    --dry-run)       DRY_RUN=1;       shift ;;
    --force)         FORCE=1;         shift ;;
    --skip-validate) SKIP_VALIDATE=1; shift ;;
    --platform)
      if [[ $# -lt 2 || "$2" == -* ]]; then
        echo "--platform requires an argument" >&2
        exit 1
      fi
      PLATFORM="$2"
      shift 2
      ;;
    -h|--help) usage; exit 0 ;;
    -*) echo "Unknown option: $1" >&2; usage >&2; exit 1 ;;
    *) POSITIONAL+=("$1"); shift ;;
  esac
done

if [[ ${#POSITIONAL[@]} -ne 2 ]]; then
  usage >&2
  exit 1
fi

PACK_DIR="${POSITIONAL[0]}"
TARGET_DIR="${POSITIONAL[1]}"

# ──────────────────────────────────────────────────────────────────────
# Pretty output helpers
# ──────────────────────────────────────────────────────────────────────

if [[ -t 1 ]]; then
  C_BOLD=$'\033[1m'; C_DIM=$'\033[2m'; C_GREEN=$'\033[32m'
  C_YELLOW=$'\033[33m'; C_RED=$'\033[31m'; C_RESET=$'\033[0m'
else
  C_BOLD=''; C_DIM=''; C_GREEN=''; C_YELLOW=''; C_RED=''; C_RESET=''
fi

info()    { echo "${C_BOLD}==>${C_RESET} $*"; }
ok()      { echo "  ${C_GREEN}✓${C_RESET} $*"; }
warn()    { echo "  ${C_YELLOW}!${C_RESET} $*" >&2; }
err()     { echo "${C_RED}✗${C_RESET} $*" >&2; }
dim()     { echo "${C_DIM}$*${C_RESET}"; }

# ──────────────────────────────────────────────────────────────────────
# Validate pack
# ──────────────────────────────────────────────────────────────────────

if [[ ! -d "$PACK_DIR" ]]; then
  err "Pack directory not found: $PACK_DIR"
  exit 2
fi

MANIFEST="$PACK_DIR/pack.yaml"
if [[ ! -f "$MANIFEST" ]]; then
  err "No pack.yaml found in $PACK_DIR"
  exit 2
fi

# Run validate-pack.sh first unless explicitly skipped. We do this BEFORE
# parsing the manifest ourselves so creators get clear, structured validation
# errors rather than mid-install bash failures. The validator lives in the
# same directory as this script.
if [[ "$SKIP_VALIDATE" -eq 0 ]]; then
  _install_script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
  _validator="$_install_script_dir/validate-pack.sh"
  if [[ -x "$_validator" ]]; then
    info "Validating pack before install..."
    if ! "$_validator" "$PACK_DIR" >&2; then
      err "Validation failed. Fix the errors above, or rerun with --skip-validate."
      exit 2
    fi
    echo
  else
    warn "Validator script not found at $_validator — skipping validation."
  fi
fi

# We use Python for YAML parsing — it's on every Mac and most Linux distros,
# and writing a YAML parser in bash would be a mistake.
if ! command -v python3 >/dev/null 2>&1; then
  err "python3 is required for manifest parsing but was not found in PATH."
  exit 2
fi

resolve_within() {
  python3 - "$1" "$2" "$3" "${4:-0}" <<'PYEOF'
import os
import re
import sys

base, rel, label, allow_empty = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4] == "1"
rel = rel.strip()

if not rel:
    if allow_empty:
        print(os.path.abspath(base))
        sys.exit(0)
    print(f"ERROR: {label} must not be empty.", file=sys.stderr)
    sys.exit(10)

if os.path.isabs(rel) or re.match(r"^[A-Za-z]:[\\/]", rel):
    print(f"ERROR: {label} must be relative, got: {rel}", file=sys.stderr)
    sys.exit(10)

base_abs = os.path.abspath(base)
resolved = os.path.abspath(os.path.join(base_abs, rel))
if os.path.relpath(resolved, base_abs) == "." and not allow_empty:
    print(f"ERROR: {label} must point inside its install root: {rel}", file=sys.stderr)
    sys.exit(10)
if os.path.commonpath([base_abs, resolved]) != base_abs:
    print(f"ERROR: {label} escapes its install root: {rel}", file=sys.stderr)
    sys.exit(10)

print(resolved)
PYEOF
}

PACK_DIR_ABS="$(cd "$PACK_DIR" && pwd)"

# Parse the manifest into shell vars + a tab-separated file list.
# Args to Python: <manifest-path> <platform>
# Output lines:
#   1: pack id
#   2: pack name
#   3: pack version
#   4: schema version
#   5: destination dir (relative)
#   6: install type (subagents | skills | extension | manual-paste)
#   7: paste_target (empty if not manual-paste)
#   8: paste_url    (empty if not manual-paste)
#   9+: <source>\t<dest> for each file
PARSED=$(python3 - "$MANIFEST" "$PLATFORM" <<'PYEOF'
import sys

path     = sys.argv[1]
platform = sys.argv[2]

# Try PyYAML; fall back to a tiny parser parameterized by the target platform.
try:
    import yaml
    with open(path) as f:
        m = yaml.safe_load(f)
except ImportError:
    m = {}
    with open(path) as f:
        lines = f.readlines()

    def strip_quotes(s):
        s = s.strip()
        if (s.startswith('"') and s.endswith('"')) or (s.startswith("'") and s.endswith("'")):
            return s[1:-1]
        return s

    # Pass 1: top-level scalars
    for ln in lines:
        if ln.startswith(('#', ' ', '\t', '\n')):
            continue
        if ':' in ln:
            k, _, v = ln.partition(':')
            v = v.strip()
            if v and not v.startswith(('|', '>')):
                m[k.strip()] = strip_quotes(v)

    # Pass 2: install.<platform>.{destination,type,paste_target,paste_url,files}
    platform_prefix = '  ' + platform + ':'
    block = {'destination': '', 'type': '', 'files': [], 'paste_target': '', 'paste_url': ''}
    in_install = False
    in_platform = False
    in_files = False
    current = {}
    for ln in lines:
        stripped = ln.rstrip('\n')
        if stripped.startswith('install:'):
            in_install = True; continue
        if in_install and stripped.startswith(platform_prefix):
            in_platform = True; continue
        if in_platform and not in_files:
            # Scalar fields inside install.<platform>:
            for field in ('destination', 'type', 'paste_target', 'paste_url'):
                prefix = '    ' + field + ':'
                if stripped.startswith(prefix):
                    block[field] = strip_quotes(stripped.split(':', 1)[1])
        if in_platform and stripped.startswith('    files:'):
            in_files = True; continue
        if in_files:
            if stripped.startswith('      - source:'):
                if current: block['files'].append(current)
                current = {'source': strip_quotes(stripped.split(':', 1)[1])}
            elif stripped.startswith('        dest:'):
                current['dest'] = strip_quotes(stripped.split(':', 1)[1])
            elif stripped and not stripped.startswith(' '):
                if current: block['files'].append(current); current = {}
                in_install = in_platform = in_files = False
    if current: block['files'].append(current)

    m.setdefault('install', {})[platform] = block

# Extract what we need
def need(d, *keys):
    for k in keys:
        if not isinstance(d, dict) or k not in d:
            return None
        d = d[k]
    return d

pack_id  = m.get('id', '')
name     = m.get('name', '')
version  = m.get('version', '')
schema   = m.get('schema_version', '')

install_block = need(m, 'install', platform)
if install_block is None:
    available = list((m.get('install') or {}).keys())
    print(f"ERROR: pack.yaml has no install.{platform} block. "
          f"Available platforms: {available or '(none)'}",
          file=sys.stderr)
    sys.exit(10)

destination   = install_block.get('destination', '')
install_type  = install_block.get('type', 'subagents')
paste_target  = install_block.get('paste_target', '')
paste_url     = install_block.get('paste_url', '')
files         = install_block.get('files', [])

if not pack_id or not name or not version or not schema:
    print(f"ERROR: pack.yaml is missing required top-level fields "
          f"(id={pack_id!r}, name={name!r}, version={version!r}, schema_version={schema!r})",
          file=sys.stderr)
    sys.exit(10)

if schema != '1.0':
    print(f"ERROR: unsupported schema_version {schema!r}; this installer supports 1.0",
          file=sys.stderr)
    sys.exit(10)

if not files:
    print(f"ERROR: install.{platform}.files is empty", file=sys.stderr)
    sys.exit(10)

print(pack_id)
print(name)
print(version)
print(schema)
print(destination)
print(install_type)
print(paste_target)
print(paste_url)
for f in files:
    src = f.get('source', '')
    dst = f.get('dest', '')
    if not src or not dst:
        print(f"ERROR: file entry missing source or dest: {f}", file=sys.stderr)
        sys.exit(10)
    print(f"{src}\t{dst}")
PYEOF
)

# Read parsed output line-by-line into an array. We avoid `mapfile` because
# macOS still ships bash 3.2 in /bin/bash, and `mapfile` is bash 4+.
LINES=()
while IFS= read -r _line; do
  LINES+=("$_line")
done <<< "$PARSED"

PACK_ID="${LINES[0]}"
PACK_NAME="${LINES[1]}"
PACK_VERSION="${LINES[2]}"
SCHEMA_VERSION="${LINES[3]}"
DESTINATION="${LINES[4]}"
INSTALL_TYPE="${LINES[5]}"
PASTE_TARGET="${LINES[6]}"
PASTE_URL="${LINES[7]}"

# Remaining lines are <source>\t<dest>
FILE_PAIRS=("${LINES[@]:8}")

info "Pack: ${C_BOLD}${PACK_NAME}${C_RESET} (id: ${PACK_ID}, v${PACK_VERSION}, schema ${SCHEMA_VERSION})"
dim   "  install platform:    ${PLATFORM} (type: ${INSTALL_TYPE})"

# ──────────────────────────────────────────────────────────────────────
# Validate target
# ──────────────────────────────────────────────────────────────────────

if [[ ! -d "$TARGET_DIR" ]]; then
  err "Target directory not found: $TARGET_DIR"
  exit 3
fi
TARGET_DIR_ABS="$(cd "$TARGET_DIR" && pwd)"

# Strip trailing slash from destination so joins don't produce ".claude/agents//foo".
DESTINATION="${DESTINATION%/}"
DEST_DIR="$(resolve_within "$TARGET_DIR_ABS" "$DESTINATION" "install destination" 1)"
LOG_DIR="$TARGET_DIR_ABS/.skill-market/installed"
LOG_FILE="$LOG_DIR/${PACK_ID}.log"

info "Target: $TARGET_DIR_ABS"
dim   "  install destination: $DEST_DIR"
dim   "  install log:         $LOG_FILE"

if [[ "$DRY_RUN" -eq 1 ]]; then
  warn "DRY RUN — no files will be written."
fi

# ──────────────────────────────────────────────────────────────────────
# Plan + conflict detection
# ──────────────────────────────────────────────────────────────────────

info "Planning install..."

declare -a TO_COPY_SRC=()
declare -a TO_COPY_DST=()
CONFLICTS=0

for pair in "${FILE_PAIRS[@]}"; do
  [[ -z "$pair" ]] && continue
  src_rel="${pair%%$'\t'*}"
  dst_rel="${pair##*$'\t'}"
  src_abs="$(resolve_within "$PACK_DIR_ABS" "$src_rel" "source path $src_rel")"
  dst_abs="$(resolve_within "$DEST_DIR" "$dst_rel" "destination path $dst_rel")"

  if [[ ! -f "$src_abs" ]]; then
    err "Source file declared in manifest does not exist: $src_rel"
    exit 2
  fi

  TO_COPY_SRC+=("$src_abs")
  TO_COPY_DST+=("$dst_abs")

  if [[ -e "$dst_abs" ]]; then
    warn "Conflict: $dst_abs already exists"
    CONFLICTS=$((CONFLICTS + 1))
  else
    ok "Will install: $dst_rel"
  fi
done

if [[ "$CONFLICTS" -gt 0 && "$FORCE" -ne 1 && "$DRY_RUN" -ne 1 ]]; then
  echo
  read -r -p "${CONFLICTS} file(s) already exist. Overwrite? [y/N] " ans
  if [[ ! "$ans" =~ ^[Yy]$ ]]; then
    err "Aborted. Rerun with --force to overwrite, or remove conflicting files first."
    exit 4
  fi
fi

# ──────────────────────────────────────────────────────────────────────
# Execute
# ──────────────────────────────────────────────────────────────────────

if [[ "$DRY_RUN" -eq 1 ]]; then
  info "Dry run complete. Nothing was written."
  exit 0
fi

info "Installing..."

mkdir -p "$DEST_DIR"
mkdir -p "$LOG_DIR"

# Truncate log; we'll append each successfully installed file
{
  echo "# Skill Market install log"
  echo "# Pack: $PACK_NAME ($PACK_ID v$PACK_VERSION)"
  echo "# Platform: $PLATFORM (type: $INSTALL_TYPE)"
  echo "# Installed: $(date -u +%Y-%m-%dT%H:%M:%SZ)"
  echo "# Files (one per line; delete these to uninstall):"
} > "$LOG_FILE"

for i in "${!TO_COPY_SRC[@]}"; do
  src="${TO_COPY_SRC[$i]}"
  dst="${TO_COPY_DST[$i]}"
  mkdir -p "$(dirname "$dst")"
  cp "$src" "$dst"
  echo "$dst" >> "$LOG_FILE"
  ok "Installed: ${dst#$TARGET_DIR_ABS/}"
done

# ──────────────────────────────────────────────────────────────────────
# Report
# ──────────────────────────────────────────────────────────────────────

echo
info "${C_GREEN}Done.${C_RESET}"
echo "  Installed ${#TO_COPY_SRC[@]} file(s) into $DEST_DIR"
echo "  Install log: $LOG_FILE"
echo

# Next-step instructions depend on the install type. `subagents`, `skills`,
# and `extension` are auto-loaded by the host platform. `manual-paste`
# requires the user to copy the exported file into a remote system.
case "$INSTALL_TYPE" in
  subagents|skills|extension)
    echo "Next steps:"
    echo "  1. Open $TARGET_DIR_ABS in the host platform"
    echo "  2. Ask the entry-point agent to do its job (see the pack's README.md)"
    echo "  3. To uninstall, delete the files listed in $LOG_FILE"
    ;;
  manual-paste)
    echo "${C_BOLD}Manual paste required.${C_RESET}"
    echo "  The exported file is NOT auto-loaded — you have to paste it into:"
    echo "    ${C_BOLD}$PASTE_TARGET${C_RESET}"
    if [[ -n "$PASTE_URL" ]]; then
      echo "    ${C_DIM}URL:${C_RESET} $PASTE_URL"
    fi
    echo
    echo "Next steps:"
    echo "  1. Open the file at:"
    for i in "${!TO_COPY_DST[@]}"; do
      echo "       ${TO_COPY_DST[$i]}"
    done
    echo "  2. Copy its contents"
    echo "  3. Paste into: $PASTE_TARGET"
    if [[ -n "$PASTE_URL" ]]; then
      echo "  4. ($PASTE_URL)"
    fi
    ;;
  *)
    echo "(no next-step instructions for install type: $INSTALL_TYPE)"
    ;;
esac

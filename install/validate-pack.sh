#!/usr/bin/env bash
# validate-pack.sh — Validate a Skill Market pack before submission.
#
# Usage:
#   validate-pack.sh <pack-dir> [--strict]
#
# Checks performed (in order):
#   1. pack.yaml exists and parses as YAML
#   2. pack.yaml validates against spec/manifest.schema.json (requires `pip install jsonschema`)
#      — falls back to a smaller hand-written check if jsonschema isn't installed
#   3. README.md exists in the pack directory
#   4. Every agent file referenced in `agents:` exists and has YAML frontmatter
#      with `name`, `description`, and `tools` keys
#   5. Every file referenced in `install.*.files` exists
#   6. The workflow.entry_point matches an agent id
#
# Modes:
#   default — warnings don't fail
#   --strict — warnings fail too
#
# Exit codes:
#   0  no errors (warnings ok unless --strict)
#   1  usage error
#   2  pack invalid

set -euo pipefail

# ──────────────────────────────────────────────────────────────────────
# Args
# ──────────────────────────────────────────────────────────────────────

usage() {
  cat <<EOF
Usage: $(basename "$0") <pack-dir> [--strict]

Arguments:
  <pack-dir>    Path to a Skill Market pack (folder containing pack.yaml).

Options:
  --strict      Treat warnings as errors.
  -h, --help    Show this help.

Example:
  $(basename "$0") packs/ml-research-assistant
EOF
}

STRICT=0
POSITIONAL=()

while [[ $# -gt 0 ]]; do
  case "$1" in
    --strict)  STRICT=1; shift ;;
    -h|--help) usage; exit 0 ;;
    -*) echo "Unknown option: $1" >&2; usage >&2; exit 1 ;;
    *) POSITIONAL+=("$1"); shift ;;
  esac
done

if [[ ${#POSITIONAL[@]} -ne 1 ]]; then
  usage >&2
  exit 1
fi

PACK_DIR="${POSITIONAL[0]}"

# Compute repo root from this script's location so we can find the schema.
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
SCHEMA="$REPO_ROOT/spec/manifest.schema.json"

# ──────────────────────────────────────────────────────────────────────
# Pretty output helpers
# ──────────────────────────────────────────────────────────────────────

if [[ -t 1 ]]; then
  C_BOLD=$'\033[1m'; C_DIM=$'\033[2m'; C_GREEN=$'\033[32m'
  C_YELLOW=$'\033[33m'; C_RED=$'\033[31m'; C_RESET=$'\033[0m'
else
  C_BOLD=''; C_DIM=''; C_GREEN=''; C_YELLOW=''; C_RED=''; C_RESET=''
fi

ERRORS=0
WARNINGS=0

err()  { echo "${C_RED}✗ ERROR:${C_RESET} $*" >&2;   ERRORS=$((ERRORS + 1)); }
warn() { echo "${C_YELLOW}! WARN:${C_RESET}  $*" >&2; WARNINGS=$((WARNINGS + 1)); }
ok()   { echo "${C_GREEN}✓${C_RESET} $*"; }
info() { echo "${C_BOLD}==>${C_RESET} $*"; }
dim()  { echo "${C_DIM}$*${C_RESET}"; }

# ──────────────────────────────────────────────────────────────────────
# Check 1: pack.yaml exists and parses
# ──────────────────────────────────────────────────────────────────────

info "Validating pack at ${C_BOLD}$PACK_DIR${C_RESET}"

if [[ ! -d "$PACK_DIR" ]]; then
  err "Pack directory not found: $PACK_DIR"
  exit 2
fi

MANIFEST="$PACK_DIR/pack.yaml"
if [[ ! -f "$MANIFEST" ]]; then
  err "No pack.yaml at $MANIFEST"
  exit 2
fi

if ! command -v python3 >/dev/null 2>&1; then
  err "python3 is required but was not found in PATH."
  exit 2
fi

# Parse + validate in one Python invocation. Output:
#   line 1: parse status (OK | ERROR: ...)
#   line 2: schema validator used (JSONSCHEMA | FALLBACK | SKIPPED)
#   line 3+: error lines prefixed with "SCHEMA_ERROR: " or "WARN: "
#   final line: "AGENTS:<json-list>" with agent file specs
#                or "AGENTS:[]"
#   followed by: "INSTALL_FILES:<json-list>" with installed file specs
#   followed by: "ENTRY_POINT:<id>"
PARSE_OUT=$(python3 - "$MANIFEST" "$SCHEMA" <<'PYEOF'
import sys, json, os

manifest_path, schema_path = sys.argv[1], sys.argv[2]

# Load manifest
try:
    try:
        import yaml
    except ImportError:
        print("ERROR: PyYAML is required. Install with: pip3 install pyyaml")
        sys.exit(0)

    with open(manifest_path) as f:
        manifest = yaml.safe_load(f)
    print("OK")
except Exception as e:
    print(f"ERROR: failed to parse pack.yaml: {e}")
    sys.exit(0)

# Schema validation
try:
    import jsonschema
    with open(schema_path) as f:
        schema = json.load(f)
    validator = jsonschema.Draft202012Validator(schema)
    errors = list(validator.iter_errors(manifest))
    print("JSONSCHEMA")
    for err in errors:
        loc = ".".join(str(p) for p in err.absolute_path) or "(root)"
        print(f"SCHEMA_ERROR: at {loc}: {err.message}")
except ImportError:
    # Fallback: hand-checked required fields
    print("FALLBACK")
    required_top = [
        "schema_version", "id", "name", "version", "description",
        "author", "role", "category", "audience",
        "compatibility", "agents", "workflow", "install",
    ]
    for k in required_top:
        if not isinstance(manifest, dict) or k not in manifest:
            print(f"SCHEMA_ERROR: missing required top-level field: {k}")
    if manifest.get("schema_version") != "1.0":
        print(f"WARN: schema_version is not '1.0': {manifest.get('schema_version')!r}")
    auth = manifest.get("author") or {}
    if not auth.get("name"): print("SCHEMA_ERROR: author.name is missing")
    if not auth.get("handle"): print("SCHEMA_ERROR: author.handle is missing")

# Always emit the agent + install + entry_point info so bash can do file-existence checks
agents = (manifest or {}).get("agents") or []
install = (manifest or {}).get("install") or {}
files = []
for plat, spec in install.items():
    for f in (spec or {}).get("files", []):
        files.append({"platform": plat, "source": f.get("source", ""), "dest": f.get("dest", "")})

print("AGENTS:" + json.dumps([{"id": a.get("id", ""), "file": a.get("file", ""), "role": a.get("role", "")} for a in agents]))
print("INSTALL_FILES:" + json.dumps(files))
print("ENTRY_POINT:" + ((manifest or {}).get("workflow") or {}).get("entry_point", ""))
PYEOF
)

# Process the parser output line by line
PARSE_STATUS=$(echo "$PARSE_OUT" | sed -n '1p')
SCHEMA_MODE=$(echo "$PARSE_OUT" | sed -n '2p')

case "$PARSE_STATUS" in
  OK)
    ok "pack.yaml parses as valid YAML"
    ;;
  ERROR:*)
    err "${PARSE_STATUS#ERROR: }"
    exit 2
    ;;
  *)
    err "Unexpected parser status: $PARSE_STATUS"
    exit 2
    ;;
esac

case "$SCHEMA_MODE" in
  JSONSCHEMA) ok "Schema validation (jsonschema)" ;;
  FALLBACK)
    warn "Schema validation: jsonschema not installed; using minimal fallback checks."
    dim "         Install with: pip3 install jsonschema"
    ;;
  SKIPPED) warn "Schema validation skipped" ;;
esac

# Extract any SCHEMA_ERROR / WARN lines from the parser
while IFS= read -r line; do
  case "$line" in
    "SCHEMA_ERROR: "*) err "${line#SCHEMA_ERROR: }" ;;
    "WARN: "*)         warn "${line#WARN: }" ;;
  esac
done <<< "$PARSE_OUT"

# Extract structured data
AGENTS_JSON=$(echo "$PARSE_OUT" | grep "^AGENTS:" | sed 's/^AGENTS://')
INSTALL_JSON=$(echo "$PARSE_OUT" | grep "^INSTALL_FILES:" | sed 's/^INSTALL_FILES://')
ENTRY_POINT=$(echo "$PARSE_OUT" | grep "^ENTRY_POINT:" | sed 's/^ENTRY_POINT://')

# ──────────────────────────────────────────────────────────────────────
# Check 3: README.md exists
# ──────────────────────────────────────────────────────────────────────

if [[ -f "$PACK_DIR/README.md" ]]; then
  ok "README.md exists"
else
  warn "README.md is missing — the marketplace listing will be sparse without it"
fi

# ──────────────────────────────────────────────────────────────────────
# Check 4: each agent file exists + has valid frontmatter
# ──────────────────────────────────────────────────────────────────────

# Use Python again to walk the agent list and check each file's frontmatter.
AGENT_CHECK=$(python3 - "$PACK_DIR" "$AGENTS_JSON" <<'PYEOF'
import sys, json, os, re

pack_dir = sys.argv[1]
agents = json.loads(sys.argv[2])

for a in agents:
    rel = a.get("file", "")
    if not rel:
        print(f"ERROR: agent {a.get('id')} has no file specified")
        continue
    abs_path = os.path.join(pack_dir, rel)
    if not os.path.isfile(abs_path):
        print(f"ERROR: agent {a.get('id')!r}: file not found: {rel}")
        continue

    with open(abs_path) as f:
        content = f.read()

    # Expect leading YAML frontmatter delimited by ---
    m = re.match(r"^---\n(.*?)\n---\n", content, re.DOTALL)
    if not m:
        print(f"ERROR: agent {a.get('id')!r}: file {rel} has no YAML frontmatter")
        continue

    fm = m.group(1)
    if "name:" not in fm:
        print(f"ERROR: agent {a.get('id')!r}: frontmatter missing `name`")
    if "description:" not in fm:
        print(f"ERROR: agent {a.get('id')!r}: frontmatter missing `description`")
    if "tools:" not in fm:
        print(f"WARN: agent {a.get('id')!r}: frontmatter missing `tools` (agent will inherit default tool set)")

    # Body sanity: at least 200 chars after frontmatter
    body = content[m.end():].strip()
    if len(body) < 200:
        print(f"WARN: agent {a.get('id')!r}: prompt body is very short ({len(body)} chars) — likely incomplete")

    print(f"OK: agent {a.get('id')!r} ({rel})")
PYEOF
)

while IFS= read -r line; do
  case "$line" in
    "ERROR: "*) err "${line#ERROR: }" ;;
    "WARN: "*)  warn "${line#WARN: }" ;;
    "OK: "*)    ok "${line#OK: }" ;;
  esac
done <<< "$AGENT_CHECK"

# ──────────────────────────────────────────────────────────────────────
# Check 5: each install file exists
# ──────────────────────────────────────────────────────────────────────

INSTALL_COUNT=$(echo "$INSTALL_JSON" | python3 -c 'import sys, json; print(len(json.load(sys.stdin)))')
if [[ "$INSTALL_COUNT" -eq 0 ]]; then
  err "install.* declares no files"
else
  python3 - "$PACK_DIR" "$INSTALL_JSON" <<'PYEOF' | while IFS= read -r line; do
import sys, json, os

pack_dir = sys.argv[1]
files = json.loads(sys.argv[2])

for f in files:
    src = f.get("source", "")
    plat = f.get("platform", "")
    abs_path = os.path.join(pack_dir, src)
    if not os.path.isfile(abs_path):
        print(f"ERROR: install[{plat}] source missing: {src}")
    else:
        print(f"OK: install[{plat}] source ok: {src}")
PYEOF
    case "$line" in
      "ERROR: "*) err "${line#ERROR: }" ;;
      "OK: "*)    ok "${line#OK: }" ;;
    esac
  done
fi

# ──────────────────────────────────────────────────────────────────────
# Check 6: entry_point matches an agent id
# ──────────────────────────────────────────────────────────────────────

if [[ -n "$ENTRY_POINT" ]]; then
  ENTRY_MATCH=$(echo "$AGENTS_JSON" | python3 -c "
import sys, json
agents = json.load(sys.stdin)
ids = [a.get('id', '') for a in agents]
print('YES' if '$ENTRY_POINT' in ids else 'NO')
")
  if [[ "$ENTRY_MATCH" == "YES" ]]; then
    ok "workflow.entry_point '$ENTRY_POINT' matches an agent"
  else
    err "workflow.entry_point '$ENTRY_POINT' does not match any agent id"
  fi
fi

# ──────────────────────────────────────────────────────────────────────
# Summary
# ──────────────────────────────────────────────────────────────────────

echo
if [[ "$ERRORS" -eq 0 && "$WARNINGS" -eq 0 ]]; then
  info "${C_GREEN}Pack is valid.${C_RESET} No errors, no warnings."
  exit 0
elif [[ "$ERRORS" -eq 0 ]]; then
  info "${C_GREEN}Pack passes${C_RESET} with ${WARNINGS} warning(s)."
  if [[ "$STRICT" -eq 1 ]]; then
    echo "(--strict: treating warnings as errors)" >&2
    exit 2
  fi
  exit 0
else
  info "${C_RED}Pack is invalid:${C_RESET} ${ERRORS} error(s), ${WARNINGS} warning(s)."
  exit 2
fi

# Code Review: HEAD~1..HEAD

> This is the **real, unedited output** of the `code-review-assistant` pack run on
> [`before.diff`](before.diff). Reproduce it yourself — see [README.md](README.md).

**Reviewed:** 2026-05-29T16:40:56+0800
**Focus:** all
**Severity threshold:** nit
**Files changed:** 3 (+34 / -0 lines)

## Summary
Blocked. This PR adds two endpoints, and both reintroduce vulnerability classes the codebase was explicitly built to avoid: `web/users.py` builds SQL by f-string interpolation (SQL injection), and `web/reports.py`'s export endpoint drops the owner-scoping that every other report query enforces (IDOR / cross-tenant data exposure). The house style — documented in `store/db.py:1` and demonstrated in the baseline `list_reports` — is parameterized, owner-scoped queries; this change deviates from it in the two most dangerous ways possible. Do not merge until the two blockers are fixed.

## Blockers (2)

### 1. SQL injection via f-string interpolation in user search
**File:** `web/users.py:16`
**Issue:** The query is built by interpolating the raw `q` and `limit` request parameters directly into the SQL string: `f"SELECT id, name, email FROM users WHERE name LIKE '%{q}%' LIMIT {limit}"`. Both values come straight from `request.args` (lines 13–14) with no escaping. An attacker can submit `q=' OR '1'='1` to dump the whole table, or `q=%' UNION SELECT id, password_hash, email FROM users --` to exfiltrate columns from any table. This is a textbook SQL injection on an authenticated-but-not-authorized surface (any logged-in user can attack the whole `users` table). It directly violates the module-level contract in `store/db.py:1` ("Always use parameterized queries") and `store/db.py:9` ("params guards injection"), and it bypasses the `query()` wrapper entirely by reaching into the private `_conn` (line 5). Note that the SQLite DB-API does not parameterize `LIMIT` by simple substitution into the `%...%` pattern — the `LIKE` value must be assembled as a bound parameter, and `limit` should be coerced to `int`.
**Suggested fix:**
```python
"""User search endpoint (added in this PR)."""
from flask import Blueprint, request, jsonify
from flask_login import login_required

from store.db import query

bp = Blueprint("users", __name__)


@bp.route("/api/users/search")
@login_required
def search_users():
    q = request.args.get("q", "")
    try:
        limit = min(int(request.args.get("limit", 20)), 100)
    except (TypeError, ValueError):
        limit = 20
    # Parameterized; the wildcards are part of the bound value, not the SQL text.
    rows = query(
        "SELECT id, name, email FROM users WHERE name LIKE ? LIMIT ?",
        (f"%{q}%", limit),
    )
    return jsonify([dict(r) for r in rows])
```

### 2. Missing owner-scoping in report export (IDOR / cross-tenant data exposure)
**File:** `web/reports.py:24` (and the dependent line-fetch at `web/reports.py:27`)
**Issue:** `export_report` looks up the report by `id` alone — `SELECT ... FROM reports WHERE id = ?` — with no `owner_id` filter and no comparison against `current_user.id`. Every other report query in the codebase is owner-scoped: the baseline `list_reports` uses `WHERE owner_id = ?` bound to `current_user.id` (lines 15–16), and the module docstring (line 1) states "Every query is scoped to the logged-in owner." Because `@login_required` only proves the caller is *some* authenticated user, any logged-in user can pass an arbitrary `report_id` and export another tenant's report, including all of its line labels and amounts (line 28). This is an insecure direct object reference / horizontal authorization bug. The line lookup at line 27 inherits the same gap, but it is downstream of the missing check — fixing the parent report scope closes it.
**Suggested fix:**
```python
@bp.route("/api/reports/<report_id>/export")
@login_required
def export_report(report_id):
    rows = query(
        "SELECT id, title, line_ids FROM reports WHERE id = ? AND owner_id = ?",
        (report_id, current_user.id),
    )
    if not rows:
        return jsonify({"error": "not found"}), 404
    report = rows[0]
    out = []
    for line_id in report["line_ids"].split(","):
        line_rows = query(
            "SELECT label, amount FROM report_lines WHERE id = ?", (line_id,)
        )
        if line_rows:
            out.append(f"{line_rows[0]['label']},{line_rows[0]['amount']}")
    body = "label,amount\n" + "\n".join(out)
    return body, 200, {"Content-Type": "text/csv"}
```

## Major (1)

### 1. Unguarded `[0]` indexing turns missing/invalid IDs into 500s
**File:** `web/reports.py:24` and `web/reports.py:27`
**Issue:** Both queries are immediately indexed with `[0]`. If a caller passes a `report_id` that does not exist, `query(...)` returns `[]` and `[0]` raises `IndexError`, surfacing as an unhandled 500 rather than a clean 404. The same applies at line 27 for any `line_id` listed in `line_ids` that has no matching `report_lines` row (e.g. a deleted line), and `report["line_ids"]` itself will raise if the column is `NULL`. Beyond being an availability/UX problem, leaking 500s on attacker-controlled input is a mild information-disclosure and DoS vector. The suggested fix for blocker #2 already resolves this for the report lookup (the `if not rows: return 404` and the per-line `if line_rows:` guard); call it out separately because even after owner-scoping is added, the `line_ids` empty/`NULL` case still needs the guard shown there.

## Minor (1)

### 1. CSV output is not quoted/escaped
**File:** `web/reports.py:28-29`
**Issue:** Rows are assembled with a bare `f"{label},{amount}"` and joined with newlines. If a `label` contains a comma, double-quote, or newline, the resulting CSV is malformed (column drift) and could enable CSV-injection in spreadsheet clients (a leading `=`, `+`, `-`, or `@` in `label`). Prefer the stdlib `csv` module writing to an `io.StringIO`, which handles quoting correctly. (uncertain on the injection severity — verify by checking whether `label` is ever user-supplied; if labels are system-generated this is purely a correctness nit, if user-supplied it edges toward major.)

## Nits (2)
- `web/users.py:5` imports the private `_conn` directly; the public `query()` helper exists precisely to centralize access. Switching to `query()` (per blocker #1) also fixes this.
- `web/reports.py:24,27` builds the CSV with manual string formatting where the stdlib `csv.writer` would be both safer and clearer (see minor #1).

## What's good
- The new test in `tests/test_users.py:1-4` exercises the happy path of the search endpoint and asserts on response shape, which is more than many drive-by endpoint additions get.
- The baseline this PR builds on (`web/reports.py:10-18`, `store/db.py`) establishes a clean, explicit security contract — parameterized queries via `query()` and owner-scoping via `current_user.id` — so the correct pattern was already in front of the author one screen up; the fixes above are just "match the existing `list_reports` style."
- Both new endpoints correctly apply `@login_required`, so authentication (though not authorization — see blocker #2) is in place.

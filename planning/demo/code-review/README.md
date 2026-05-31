# Demo: `code-review-assistant` catches real bugs

A reproducible before/after for the wedge launch (see [`../../go-to-market.md`](../../go-to-market.md)).

- **Before** — [`before.diff`](before.diff): a realistic 54-line PR adding two Flask
  endpoints (user search + report CSV export) to a small app whose baseline already
  uses parameterized, owner-scoped queries.
- **Share image** — [`review-card.png`](review-card.png): a terminal-styled "money shot"
  of the result (install → BLOCKED + the 4 findings) for the Show HN / Reddit post.
- **After** — [`review.md`](review.md): the **real, unedited** output of the pack run
  on that diff. It found, with concrete `file:line` + suggested fixes:
  - **Blocker** — SQL injection (f-string interpolation, bypassing the `query()` helper)
  - **Blocker** — IDOR: the export endpoint dropped the owner-scoping every other query enforces
  - **Major** — unguarded `[0]` indexing → 500s on missing IDs
  - **Minor** — unescaped CSV (with an honest "(uncertain — verify by …)" note)
  - plus 2 nits and a fair "What's good" section

The point for a skeptical reader: the non-obvious bug (the missing authorization check)
is the one a human reviewer most often misses, and the pack caught it by noticing the
change *deviated from the codebase's own established pattern* — not from a generic rule.

## Reproduce it

```bash
# 1. Build the demo repo (baseline commit + the buggy PR commit)
#    The exact files are listed at the bottom of this README.

# 2. Install the pack into that repo
npx skillmarket install code-review-assistant /path/to/cr-demo

# 3. In Claude Code, open the repo and ask the code-reviewer subagent:
#    "Use the code-reviewer subagent. target: HEAD~1..HEAD"

# It writes the review to ./reviews/<timestamp>-head-1..head.md
```

This particular capture was produced 2026-05-29 by running the exact
`packs/code-review-assistant/agents/code-reviewer.md` system prompt over the real
`git diff HEAD~1..HEAD` of the demo repo (the agent ran `git diff`, read the files,
and grepped for the house pattern before writing findings).

## The demo repo

Two commits:

1. **baseline** — `store/db.py` (a parameterized `query()` helper), `web/reports.py`
   (a `list_reports` endpoint that is parameterized *and* owner-scoped), `tests/`.
2. **the PR** (`before.diff`) — adds `web/users.py::search_users` (raw f-string SQL)
   and appends `web/reports.py::export_report` (no owner check, N+1-shaped line loop,
   unguarded `[0]`), plus a happy-path test that doesn't cover the security holes.

The baseline matters: it's what lets the reviewer say "the rest of your codebase does
this right — match it," which is far more persuasive than a generic lint rule.

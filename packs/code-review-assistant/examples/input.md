# Example input

The user just committed a small change adding `/login` and `/reset-password` endpoints to a Node/Express service. They open the project in Claude Code and say:

> Use the code-reviewer subagent on HEAD~1..HEAD.

The agent runs:

```bash
git diff HEAD~1..HEAD --stat       # 2 files changed, +38 / -0 lines
git diff HEAD~1..HEAD               # the actual diff
git log -1 HEAD --pretty=fuller     # commit metadata
```

It then reads the full current contents of the changed files (`src/auth.js`, `src/server.js`) for context, classifies findings into Blockers / Major / Minor / Nits, and writes the report to `./reviews/<timestamp>-<target-slug>.md`.

The diff in this run contained genuinely flawed code: SQL injection in both endpoints, plaintext password comparison, weak token entropy via `Math.random()`, secrets leaking to stdout logs, missing input validation, no token expiry, a forgeable session ID, and route handlers registered after `export default`. The agent caught all of them. See [`output.md`](output.md) for the actual report.

---

## Other ways to invoke it

| What the user says | Resolves to |
|---|---|
| "Check my last commit" | `target=HEAD~1..HEAD, focus=all, severity_threshold=nit` |
| "Do a security-only review of `src/auth/**`, major and above" | `target=src/auth/**, focus=security, severity_threshold=major` |
| "Review `main..feature/payments-refactor`" | Multi-commit cumulative diff against main |
| "Look at https://github.com/foo/bar/pull/847" | PR review (requires the `github` MCP server) |

## What the user expects to happen

For a typical 1-commit review on a project with 5–15 files changed:

- ~1–3 minutes wallclock
- ~10K–30K tokens
- One report file written to `./reviews/<timestamp>-<slug>.md`
- A short chat message summarizing severity counts and top-line assessment

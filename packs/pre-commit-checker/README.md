# Pre-Commit Checker

A focused gate that runs before you commit. Detects your toolchain, runs lint + typecheck + tests on the staged diff only, and tells you whether you're good to push.

Built for solo developers who keep finding out something is broken from CI 10 minutes after pushing.

## What it does

Given staged changes (the default) or your full working tree (`--all`), the agent:

1. Detects whether the project is Node / Python / Go / Rust / Ruby (or asks if it can't tell).
2. Runs the project-native checks: lint, type-check, tests.
3. Optionally runs a dependency vulnerability scan (`--security`).
4. Reports a single **PASS** or **FAIL** with per-check breakdown.

It does **not** modify your code. It reports.

## What you give it

| Input | Required | What it is |
|---|---|---|
| `scope` | no | `staged` (default), `all` (include unstaged), `last-commit` (HEAD~1..HEAD) |
| `include_security_scan` | no | `true` to also run `npm audit` / `pip-audit` / `cargo audit`. Default false |
| `save_report` | no | `true` to save the full report to disk |

## What you get back

- A **PASS** or **FAIL** line.
- Per-check results: lint (passed / N issues), typecheck (passed / N errors), tests (X passed / Y failed).
- For each failure: file:line, the rule or error, and the actual command output trimmed to the relevant lines.

## Compatibility

| Platform | Status | Notes |
|---|---|---|
| Claude Code | ✓ Supported | Requires `shell` to run project-native tools |
| GPT | Supported (untested) | Manual-paste Custom GPT variant. Works from pasted diffs, uploaded files, and command output. |

## Toolchain detection

The agent recognizes a project by the files in the repo root:

| File | Inferred toolchain | Checks |
|---|---|---|
| `package.json` | Node | `npm run lint`, `tsc --noEmit`, `npm test`, optionally `npm audit` |
| `pyproject.toml` or `setup.py` | Python | `ruff check`, `mypy`, `pytest`, optionally `pip-audit` |
| `go.mod` | Go | `golangci-lint run` or `go vet`, `go test`, optionally `govulncheck` |
| `Cargo.toml` | Rust | `cargo clippy`, `cargo check`, `cargo test`, optionally `cargo audit` |
| `Gemfile` | Ruby | `rubocop`, `rspec`, optionally `bundle audit` |

If no recognized config exists, the agent asks the user to specify the commands.

## Installing

```bash
npx skillmarket install pre-commit-checker <your-project>
npx skillmarket install pre-commit-checker <your-project> --platform gpt
```

or the shell installer:

```bash
./install/install-pack.sh packs/pre-commit-checker /path/to/your/project
```

The GPT install exports a paste-ready instructions file under
`skill-market-exports/pre-commit-checker/`.

## Trying it out

After installing, stage some changes and say:

> Use the pre-commit-checker subagent.

The agent uses your stage and reports back in 30s–2min depending on test suite size.

## Wiring it into a git hook (optional)

This pack is designed to be invoked manually. If you want it to gate every commit, install a `pre-commit` hook that invokes Claude Code non-interactively — but be aware that real test suites are often slower than a 30s commit cycle. Most users get more value running it ad hoc when they think they're done.

## What it isn't

- Not a replacement for CI. CI is canonical; this is feedback.
- Not a security tool. The opt-in security scan is dependency-vulnerability-only — it doesn't read your code for vulns. (The `code-reviewer` pack does that.)
- Not a fixer. It tells you what's wrong; you fix it.

# Example input

A user is about to commit a small change in a Python project. They've staged the addition of a `multiply` function in `src/calc.py`. In Claude Code:

> Use the pre-commit-checker subagent.

The agent runs:

```bash
git diff --cached --name-only --diff-filter=ACMR   # → src/calc.py
```

It detects the toolchain by spotting `pyproject.toml` at the repo root. Then in one Bash call, in parallel:

```bash
ruff check src/calc.py > /tmp/lint.out 2>&1 & LINT_PID=$!
mypy src/calc.py       > /tmp/type.out 2>&1 & TYPE_PID=$!
wait $LINT_PID; LINT_RC=$?
wait $TYPE_PID; TYPE_RC=$?
```

Then sequentially:

```bash
pytest -q --no-header
```

The rest of the file (not the staged change itself) has accumulated issues from prior commits — that's normal in real codebases. The checker lints the *whole file* even though the diff is small, which is the right behavior: the staged change is what triggered the run, but the lint applies to the file as it will exist after commit.

See [`output.md`](output.md) for what the agent actually produced.

# Example output

**This is a real run** — the checker pointed at a small Python project (`calc`) with a staged change that adds a `multiply` function. The rest of the file has pre-existing lint / type / test issues. The agent's report:

```
Pre-commit check — ✗ FAIL

Scope: staged · 1 source file(s) · toolchain: Python

  Lint        ✗ FAIL  ·  3 issue(s)
  Typecheck   ✗ FAIL  ·  1 error(s)
  Tests       ✗ FAIL  ·  2 passed, 1 failed
  Security    – skipped  ·  include_security_scan=false

### Findings

Lint (ruff)
  src/calc.py:1:8   F401  `os` imported but unused
  src/calc.py:10:5  F841  Local variable `unused_local` assigned but never used
  src/calc.py:18:35 E711  Comparison to `None` should be `x is None`

Typecheck (mypy --strict)
  src/calc.py:12    return-value  `divide()` declared `-> int` but bare `return` yields None

Tests (pytest, whole suite — runners aren't reliably scoped to staged files)
  tests/test_calc.py:14  test_divide_by_zero_returns_zero — assert None == 0
    Root cause: divide(10, 0) returns None (see typecheck error above) instead of 0.

Note: pytest's initial run was blocked by an environment-level plugin conflict
(`pytest_nengo` → `nengo` → numpy `product` ImportError) unrelated to this repo.
Re-ran with `-p no:nengo` to get a clean result. Recommend pinning numpy or
uninstalling pytest-nengo in this environment.

FAIL — 5 issue(s) across lint, typecheck, tests. Fix and re-run.
```

Things the agent did well in this run:

- Caught all three lint issues (unused import, unused variable, `== None`) with file:line and rule codes.
- Connected the typecheck error to the failing test causally ("the test fails *because* the function returns None instead of 0") rather than reporting them as unrelated.
- Handled a real-world environment quirk (pytest plugin conflict) gracefully — retried once with the plugin disabled, surfaced both the result and the underlying fix.
- Trimmed lint output to file:line + rule + message; no ruff fix-hint clutter.

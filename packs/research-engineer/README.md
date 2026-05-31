# Research Engineer

The "engineering and execution" stage of the research suite. Hand it an experimental protocol; it writes the code, runs the experiment reproducibly, and returns results with honest analysis.

Its differentiator: when a code agent like **Codex** is available, the implementation engineer delegates the heavy, iterative coding to it — and reviews every diff before running. No Codex? It writes and runs the code natively. Either way, *you* never get code nobody read.

## The team

| Agent | Role | Does |
|---|---|---|
| **research-engineer** | manager | Plans implementation, enforces reproducibility, runs a cheap smoke test, gates the costly full run behind your approval, reports results |
| **implementation-engineer** | worker | Writes the code. Delegates heavy units to Codex (`codex exec`) when present, reviewing each diff; falls back to native implementation |
| **results-analyst** | worker | Statistics, significance tests, figures, and a report that separates what the data supports from what it doesn't |

## What you give it

| Input | Required | What it is |
|---|---|---|
| `protocol_path` | yes | Markdown experimental protocol (e.g. from the experiment-designer pack) |
| `compute_budget` | no | `laptop-cpu` / `single-gpu` (default) / `multi-gpu` / `cluster` |
| `use_codex` | no | `auto` (default) / `always` / `never` — controls Codex delegation |
| `language` | no | Default `python` |

## What you get back

- **`experiments/<slug>/src/`** — runnable code with a README (exact run command) and pinned `requirements.txt`
- **`experiments/<slug>/runs/<timestamp>/`** — metrics, logs, checkpoints, and the exact config used (reproducible)
- **`experiments/<slug>/analysis.md`** — the results report with tables, significance, figures, and an explicit "what the data does NOT support" section

## Compatibility

| Platform | Status | Notes |
|---|---|---|
| Claude Code | ✓ Supported | Needs shell + code execution. **Optional**: the Codex CLI for heavy-coding delegation |
| GPT | Unsupported | Custom GPT cannot run local experiments, manage artifacts, or delegate to the Codex CLI. |

## Optional: the Codex CLI

This pack works without Codex — it just writes the code itself. But if you have the [OpenAI Codex CLI](https://github.com/openai/codex) installed and authenticated (`codex` on your PATH), the implementation engineer will offload large/iterative coding units to it and review the results. This is faster on big implementations and lets the Claude-side agents focus on planning, reproducibility, and analysis.

```bash
# Verify Codex is available (optional)
command -v codex && codex --version
```

Control delegation per run with `use_codex`: `auto` (default — delegate heavy units), `always`, or `never`.

## Installing

```bash
npx skillmarket install research-engineer <your-project>
```

or the shell installer:

```bash
./install/install-pack.sh packs/research-engineer /path/to/your/project
```

## Trying it out

After installing, with a protocol on disk:

> Use the research-engineer subagent. Protocol: ./experiments/protocol.md. Compute budget: single-gpu.

It will confirm the environment, scaffold the experiment, build the code (delegating to Codex if present), smoke-test, show you the full-run estimate, and — once you approve — run it and analyze.

## Where it sits in the research suite

```
research-assistant  →  research-ideation-lab  →  experiment-designer  →  [ research-engineer ]  →  paper-writer
   (literature)          (hypotheses)              (protocol)              (code + runs + analysis)   (drafting)
```

The protocol it consumes is the natural output of `experiment-designer`; its `analysis.md` feeds `paper-writer`.

## What it isn't

- **Not a hyperparameter-search service.** It runs the protocol you give it. Large sweeps need an explicit protocol that says so.
- **Not a compute provider.** It runs on your hardware (or your cloud); it respects `compute_budget` but doesn't provision machines.
- **Not a substitute for your judgment on the result.** It reports honestly; you decide what the finding means for your work.

## Honest limits

- Reproducibility depends on the environment being capturable — it pins seeds and deps, but it can't pin away nondeterministic GPU kernels. The report flags when results are single-seed or high-variance.
- Codex delegation quality depends on the protocol's precision. A vague protocol produces vague code regardless of who writes it.
- Long runs are long. The pack gates them behind a cost checkpoint, but it can't make a 12-hour training run fast.

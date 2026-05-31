# Fine-Tune Runner

**Turns a fine-tuning recipe into a reproducibly trained model, an honest eval against the base, and a model card — for ML practitioners who want a research finding actually applied to a real model.** The optional "research → production" stage of the research suite.

A three-agent team:

- **finetune-lead** (manager) — confirms environment + budget, sets up reproducible scaffolding, runs a cheap smoke-train, **checkpoints the full-run cost before any real spend**, runs the fine-tune, and writes the model card.
- **training-engineer** (worker) — writes and runs the training code (data pipeline, LoRA/QLoRA/full/SFT, a deterministic resumable loop). Delegates heavy/iterative code to the **Codex CLI** when available and reviews every diff; native fallback.
- **eval-harness** (worker) — evaluates the fine-tuned model **against the base**, with regression (capability/safety) and overfitting/contamination checks, and returns a ship / don't-ship verdict.

## What you give it

- A **recipe** (`recipe_path`): base model, dataset (+ splits and license), method, hyperparameters, and the **target metric + acceptance threshold**. It can be the output of the `experiment-designer` / `research-engineer` packs, or written by hand.
- Optional: `compute_budget` (`laptop-cpu` | `single-gpu` | `multi-gpu` | `cloud`), `use_codex` (`auto`/`always`/`never`), `cost_ceiling`.

## What you get back

- Runnable, **resumable** training + eval code under `./finetune/<slug>/src/`.
- The trained **adapter/weights + tokenizer + exact config** under `./finetune/<slug>/runs/<timestamp>/`.
- An **eval report** (`eval.md`): target metric vs base, regression and contamination checks, verdict.
- A **model card** (`MODEL_CARD.md`): base model, data + license + PII note, method, eval vs base, intended use, limitations, compliance.

## Compatibility

| Platform | Status | Tested | Notes |
|---|---|---|---|
| Claude Code | supported | ☐ not yet | Pack + flow complete; a real fine-tune run is gated on your environment (GPU/VRAM, base model, dataset, creds). Codex CLI optional but recommended. |
| GPT | unsupported | ☐ not applicable | Custom GPT cannot run training scripts, manage checkpoints, estimate real spend from the environment, or evaluate model artifacts. |

### Required tools

- **shell** + **code execution** — run training/eval scripts and (optionally) the Codex CLI.
- **read/write/edit file** — recipe, code, configs, eval report, model card.

Optional: the **OpenAI Codex CLI** (`codex` on PATH, authenticated) so the training engineer can delegate heavy coding via `codex exec` and review the diffs. Without it, code is written natively.

## Install

```bash
npx skillmarket install finetune-runner
# or from a local checkout:
node cli/bin/skill-market.js install packs/finetune-runner /your/project --local
```

This installs the three agents into `.claude/agents/`.

## Trying it out

Point the lead at a recipe:

> Use the finetune-lead subagent. recipe_path: ./finetune/recipe-lora-support-classifier.md. compute_budget: single-gpu. use_codex: auto. cost_ceiling: $15.

The lead confirms your environment in one round, scaffolds the run, smoke-trains, then **stops and shows you a cost estimate before spending anything**.

## Edge cases & known limits

- **No GPU**: the lead offers a CPU-feasible tiny variant to validate the pipeline, a cloud cost estimate, or stops at scaffolding — it won't fake a run.
- **OOM**: it reduces batch size / raises gradient accumulation / switches to QLoRA / shortens sequence length, then re-estimates and re-confirms.
- **The fine-tune didn't help**: that's reported plainly as a DON'T-SHIP result — a fine-tune that doesn't beat the base, or that regresses safety/general capability, is common and is not hidden.
- **Real execution is env-gated**: the design, scaffolding, and cost-checkpoint flow are built and validated, but an end-to-end run needs your hardware, model, and data — so the platform is marked `tested: false` until that run happens.
- **Data licensing/PII**: if the dataset's license or PII status is unclear, the lead flags it before training rather than proceeding silently.

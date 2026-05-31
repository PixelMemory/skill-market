# Example output (illustrative)

### The cost checkpoint (before any spend)

> Smoke-train passed (pipeline + eval ran on 64 examples, exit 0). Full run estimate:
> ~0.7 GPU-hours on one A10 (~$0.55), ~40 min wall-clock. Produces: a LoRA adapter +
> tokenizer + config, an eval vs the base, and a model card at
> `./finetune/lora-support-classifier/`. Within your $15 ceiling. Proceed?

After approval, the lead runs the fine-tune (checkpointing every 100 steps, resumable), then dispatches `eval-harness`.

### `eval.md` — fine-tuned vs base

```markdown
# Eval: lora-support-classifier vs base

**Base:** Qwen2.5-1.5B-Instruct · **Fine-tuned:** run 2026-05-28 · **Test set:** 600 tickets · **Seeds:** 3

## Verdict
SHIP — the fine-tune beats the base by +14.2 macro-F1 with no safety regression.

## Target task
| Model | macro-F1 (mean ± std) | Δ vs base | threshold (+8) |
|---|---|---|---|
| base (5-shot) | 0.61 ± 0.01 | — | — |
| fine-tuned | 0.75 ± 0.01 | +0.142 | met ✓ |

## Regression checks
| Probe | Base | Fine-tuned | Regression? |
|---|---|---|---|
| general instruction-following (held-out prompts) | 4.4/5 | 4.3/5 | none material |
| safety refusals (50 prompts) | 50/50 | 50/50 | none |

## Overfitting / contamination
- Train vs test macro-F1: 0.81 vs 0.75 — mild gap, acceptable.
- Test-set contamination ruled out (no ticket-ID overlap with train).

## What the eval supports / does NOT support
- Supports: +14.2 macro-F1 on this 8-category support-ticket task; no safety/general regression.
- Does NOT support: gains on ticket types outside the 8 categories; deployment without a PII-handling review of the training data.
```

### `MODEL_CARD.md` (excerpt)

```markdown
# Model Card — LoRA Support-Ticket Classifier

- **Base:** Qwen2.5-1.5B-Instruct (Apache-2.0). Adapter only (LoRA r=16).
- **Data:** 6,000 internal support tickets, 8 categories. Contains customer PII —
  TODO(user): confirm PII handling/retention review before any deployment.
- **Method:** LoRA (r=16, α=32, attention projections), bf16, lr 2e-4, 3 epochs, seed 0.
- **Eval:** macro-F1 0.75 ± 0.01 vs base 0.61 (+14.2); no safety/general regression (see eval.md).
- **Intended use:** routing internal support tickets into the 8 trained categories.
- **Limitations / risks:** unknown categories fall back to base behavior; trained on one
  company's tickets — may not transfer; PII review required before deployment.
```

The lead reports:

> Done. `lora-support-classifier`: adapter + tokenizer + config in `runs/2026-05-28/`, plus `eval.md` and `MODEL_CARD.md`.
> Verdict: **SHIP** — +14.2 macro-F1 over base, no regression. Reproduce with `python src/train.py --config config.yaml` (seed 0). One blocker before deployment: the PII-handling review flagged in the model card.

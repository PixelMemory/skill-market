# Example output

### The cost checkpoint (after the smoke run)

> Smoke run passed (1 epoch, 500-image subset, batch 32 — completed in 41s, wrote `metrics.json`).
>
> Full run estimate: 3 conditions (baseline, +contrastive, ablation×3 loss weights) × 50 epochs on CIFAR-10, ~**35 min total** on your GPU. Will write per-condition metrics, checkpoints, and learning curves to `./experiments/contrastive-aux-loss/runs/<timestamp>/`. Config pinned at `config.yaml` (seed 1337). Proceed?

User: go.

### The final report

> Done. Experiment `contrastive-aux-loss`:
> - Code: `./experiments/contrastive-aux-loss/src/` (run with: `python -m src.run --config config.yaml`)
> - Runs: `./experiments/contrastive-aux-loss/runs/20260528T0142Z/` (5 conditions)
> - Analysis: `./experiments/contrastive-aux-loss/analysis.md`
>
> Headline result: the contrastive auxiliary loss improved test accuracy by **+2.1 points (76.4 → 78.5, paired across 3 seeds, p=0.04, d=1.2)** at 50 epochs, but the gain **vanished by the full 200-epoch budget** — consistent with a sample-efficiency effect rather than an asymptotic one. Reproduce with `python -m src.run --config config.yaml` (seed 1337).
>
> Per-unit build note: data loader, training loop, eval → built via Codex (3 diffs reviewed, 1 sent back for a hardcoded-path fix); contrastive head + loss → built natively.

### Excerpt from `analysis.md`

```markdown
## What the data supports
- A +2.1pt accuracy gain at 50 epochs, significant across 3 seeds (p=0.04, d=1.2).
- The effect is largest in the low-data regime (first 20 epochs) — see fig-1.

## What the data does NOT support
- Any claim of asymptotic improvement: by 200 epochs baseline and method are
  within noise (Δ=0.3pt, p=0.6). Do not claim "contrastive loss improves
  accuracy" without the "sample efficiency" qualifier.
- A monotonic loss-weight relationship: the ablation shows weight 0.1 and 0.5
  perform equally; 1.0 hurts. n=3 per setting — underpowered for a fine claim.

## Threats to validity
- Single dataset (CIFAR-10). The effect may not transfer.
- 3 seeds is thin; the ablation especially needs more.
```

Note how the analyst refused to let the headline overstate: the honest finding is "sample efficiency, not asymptotic," and the report says so explicitly.

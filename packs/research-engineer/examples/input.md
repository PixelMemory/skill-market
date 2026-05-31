# Example input

A grad student has an experimental protocol at `./experiments/protocol-contrastive.md` (produced by the experiment-designer pack) testing whether a contrastive auxiliary loss improves sample efficiency on a small image-classification benchmark. They have a single GPU and the Codex CLI installed.

In Claude Code:

> Use the research-engineer subagent. Protocol: ./experiments/protocol-contrastive.md. Compute budget: single-gpu. use_codex: auto.

The lead engineer:

1. Reads the protocol and probes the environment:
   ```bash
   command -v codex && codex --version      # codex 0.x present
   python --version; nvidia-smi | head -5    # 1× GPU
   ```
2. Confirms one thing with the user: "CIFAR-10 will be downloaded to ./data on first run (~170MB) — OK?" → yes.
3. Decomposes the protocol into units: data loader, base model (ResNet-ish), contrastive head + loss (the novel bit), training loop, baseline (no aux loss), evaluation, one ablation (loss weight sweep).
4. Decides delegation (`auto`): data loader, training loop, evaluation → Codex (boilerplate-heavy). Contrastive head + loss → native (it's the actual contribution; the engineer keeps tight control). Baseline → trivial config flag.
5. Scaffolds `./experiments/contrastive-aux-loss/` with config, pinned requirements, src/, runs/.
6. Dispatches the implementation-engineer, which delegates the boilerplate units to `codex exec` (reviewing each diff) and writes the contrastive loss natively.
7. Reviews the assembled code, then runs a smoke test: 1 epoch, 500 images, tiny batch.
8. Smoke passes. Checkpoints with the user on the full-run estimate.

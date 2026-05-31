# Example input (illustrative)

> This pack's design, scaffolding, and cost-checkpoint flow are complete, but a real fine-tune needs your GPU/model/data — so this walkthrough is **illustrative**, not a captured run (the pack is marked `tested: false` until a real run lands).

A practitioner has a recipe at `./finetune/recipe-lora-support-classifier.md`:

- **Base model:** Qwen2.5-1.5B-Instruct (Apache-2.0)
- **Dataset:** 6,000 labeled support tickets → 8 categories; 80/10/10 train/val/test; internal, contains customer **PII**
- **Method:** LoRA (r=16, α=32, target = attention projections), bf16
- **Hyperparameters:** lr 2e-4, 3 epochs, effective batch 32 (16 × grad-accum 2), max_seq 512, seed 0
- **Target metric:** macro-F1 on the held-out test set; **acceptance: beat the base (few-shot) by ≥ 8 points with no safety regression**

In Claude Code:

> Use the finetune-lead subagent. recipe_path: ./finetune/recipe-lora-support-classifier.md. compute_budget: single-gpu. use_codex: auto. cost_ceiling: $15.

The lead:

1. Reads the recipe; flags the **PII** in the dataset (must be handled before any deployment) and checks the base-model license permits fine-tuning.
2. Checks the environment (GPU/VRAM, torch+CUDA, peft/trl, Codex on PATH) and confirms in one round.
3. Scaffolds `./finetune/lora-support-classifier/` (config with pinned seed, pinned requirements, `runs/` dir) before any code.
4. Dispatches `training-engineer`, which delegates the data pipeline + LoRA loop to Codex and reviews the diffs.
5. Smoke-trains: 64 examples, 2 steps, plus a save/reload and a 16-example eval. Passes.
6. **Checkpoints the cost** before the real run (see output).

# Research Suite — End-to-End Runbook (with Codex)

> **What this is**: a literal copy-paste script for running all five research packs as one pipeline on a single real question, on your laptop, with Codex doing the heavy coding. Following this proves the suite works end to end — especially **Stage 4b, the Codex-delegation path**, which is the one piece the in-house dogfood could not exercise.
> **Read when**: you have ~60–90 minutes and want to validate the whole suite before announcing it.
> **Companion**: [research-suite-test-plan.md](research-suite-test-plan.md) for the detailed pass/fail criteria at each stage (this runbook is the "what to type"; that doc is the "what good looks like").
> **Last reviewed**: 2026-05-28

---

## The short version (what you actually do)

1. **Install & authenticate Codex** so `codex --version` works (Part 0).
2. **Install the 5 packs** into a fresh git dir (Part 1).
3. **Open `claude` in that dir** and paste the **5 stage prompts** in order (Part 2). Each stage writes a file the next stage reads.
4. At **Stage 4**, use `use_codex: auto` — watch the engineer detect Codex, delegate the training/pruning code to it, and review the diff. That's the headline feature.
5. **Fill in the results log** (Part 3) and update the test plan's matrix.

The question is already chosen and pre-substituted into every prompt below, so you can run the whole thing without thinking up a topic. Swap it if you'd rather use your own (notes in Part 2).

---

## The question (chosen so the whole run is cheap but exercises everything)

> **Does the "rewind-to-init" requirement of the Lottery Ticket Hypothesis actually matter at small scale — or do late-rewinding and random re-initialization of the winning mask match it for a small MLP on MNIST?**

Why this question is the right test vehicle:

- **Stage 1 (literature)** has rich, real sources — Frankle & Carbin 2019, Frankle et al. 2020 (linear mode connectivity / rewinding), Chen et al. 2020 (rewinding breaks down). Web search will find them.
- **Stage 2 (ideation)** flows naturally from the gap (you already dogfooded the lottery-ticket thread here).
- **Stage 4 (engineering)** needs **real, non-trivial code** — an MNIST MLP, a training loop, iterative magnitude pruning, 3 seeds, and **four conditions** (rewind-to-init, late-rewind, random-reinit, random-mask). That's enough lines and boilerplate that `use_codex: auto` **will** delegate to Codex — so the headline feature is genuinely exercised.
- **But it's cheap to run**: MNIST + a small MLP on CPU is minutes, not hours. You get a real end-to-end result without GPU spend. (Heavy *code*, light *compute* — exactly what you want for a validation run.)

---

## Part 0 — Prerequisites

### 0.1 Install and authenticate Codex (the new bit)

The suite uses Codex at Stage 4 only. Install it however you like; the **only gate that matters** is that the next two checks pass.

```bash
# One of these (pick what fits your setup):
npm install -g @openai/codex      # npm
# or
brew install codex                # Homebrew

# Authenticate (opens a browser to sign in, or set an API key):
codex login
# or: export OPENAI_API_KEY=sk-...
```

**Verify — this is exactly what the pack checks:**

```bash
command -v codex && codex --version      # must print a path + version
codex --help | grep -iE 'exec|run|non-?interactive'   # must show a non-interactive subcommand
```

If both succeed, the implementation-engineer will detect Codex and delegate. If `command -v codex` fails, Stage 4 silently falls back to native coding (still works — but then you haven't tested 4b).

### 0.2 The rest of the environment

```bash
# This machine's system Node is broken (icu4c). Use the nvm Node for ALL node/npm:
export PATH="/Users/felixhao/.nvm/versions/node/v19.6.0/bin:$PATH"
node --version        # should print v19.6.0

# Python for the experiment (Stage 4 runs Python):
/opt/anaconda3/bin/python3 --version    # has numpy/scipy/pytest; add torch if missing
/opt/anaconda3/bin/python3 -c "import torch" 2>/dev/null && echo "torch ok" || echo "pip install torch (CPU build is fine)"
```

- **Web search + web fetch must be enabled** in your Claude Code session (Stages 1–2 need them).
- A small CPU-only PyTorch is enough for the experiment. If you'd rather avoid torch, tell the research-engineer "use numpy only" at Stage 4 and it will implement the MLP by hand — still fine.

---

## Part 1 — Install the suite into a fresh dir

```bash
export PATH="/Users/felixhao/.nvm/versions/node/v19.6.0/bin:$PATH"
mkdir -p ~/research-suite-run && cd ~/research-suite-run
git init -q     # several packs write into ./research-output and ./experiments; a repo makes diffs reviewable

for p in ml-research-assistant research-ideation-lab experiment-designer research-engineer paper-writer; do
  node /Users/felixhao/code/Skill_market/cli/bin/skill-market.js install \
    /Users/felixhao/code/Skill_market/packs/$p . --local --force --no-telemetry \
    && echo "installed $p" || echo "FAILED $p"
done

claude     # start Claude Code in this directory
```

You should see five "installed …" lines. Now paste the stage prompts below, in order, into that `claude` session.

---

## Part 2 — The five stages (paste in order)

> Each stage writes a file; the next stage reads it. Don't skip — the hand-off **is** the thing being tested. After each stage, glance at the "carry-forward" file before moving on.

### Stage 1 — Literature (`ml-research-assistant`)

```
Use the synthesis-manager subagent to do a literature review on "the Lottery Ticket Hypothesis and whether the rewind-to-init / late-rewinding requirement holds at small scale". Time range: include the seminal 2019–2020 works plus anything since. Deep-read 4 papers.
```

When it checkpoints with the paper list, reply `go` (or trim the list first).
**Carry forward**: `./research-output/related-work-draft.md` — should end with a sharp, falsifiable gap.

### Stage 2 — Hypotheses (`research-ideation-lab`)

```
Use the ideation-lead subagent. Topic: "the rewind requirement of the Lottery Ticket Hypothesis at small scale". Gap analysis: ./research-output/related-work-draft.md. Risk appetite: balanced.
```

Reply `go` at the risk-appetite checkpoint.
**Carry forward**: the top hypothesis in `./research-output/hypothesis-shortlist.md`.

### Stage 3 — Protocol (`experiment-designer`)

Use the hypothesis Stage 2 recommended. If you'd rather pin it for a predictable run, use this one (it matches the chosen question and gives the engineer clean baselines/ablations):

```
Use the experiment-lead subagent. Hypothesis: "For a small MLP on MNIST, iterative magnitude pruning finds sparse subnetworks that match dense accuracy (within 1%) up to ~90% sparsity, and the rewind-to-init requirement does NOT matter at this scale: late-rewinding and random re-initialization of the winning mask perform equivalently to rewind-to-init, while a random mask at the same sparsity does not." Hypothesis path: ./research-output/hypothesis-shortlist.md. Compute budget: laptop-cpu. Rigor: quick-check.
```

Reply `go` at the scope checkpoint.
**Carry forward**: `./experiments/protocol-*.md` — confirm it names the four conditions, the metric (accuracy at matched sparsity), seeds, and pre-registered success/failure criteria.

### Stage 4 — Code + run + analysis (`research-engineer`) — **the headline test**

This is the stage that matters. Run it with **`use_codex: auto`** so Codex does the heavy coding:

```
Use the research-engineer subagent. Protocol: ./experiments/protocol-<slug>.md   (use the real filename from Stage 3). Compute budget: laptop-cpu. use_codex: auto.
```

**Watch for these — this is what you're validating (4b):**
- It runs `command -v codex` / `codex --version` and says it found Codex.
- It **decomposes** the protocol and delegates the big/boilerplate units (training loop, pruning loop, multi-seed harness) to `codex exec`, while keeping small/novel glue native.
- After Codex writes code, the engineer **reviews the diff** (`git diff`) and accepts or rejects — you should see it reason about the changes, not blind-accept.
- It **rejects scope creep** if Codex touches files outside `./experiments/<slug>/`.
- It sets up **reproducibility scaffolding first** (config with pinned seed, pinned requirements, `runs/` dir) *before* writing experiment code.
- It runs a **smoke test** (tiny subset/1 epoch, and enough conditions that the analysis step actually runs) and then **checkpoints with a cost estimate**. For this experiment the full run is cheap, so it should say so and proceed — but it should still show the smoke passed first.

**Optional control (proves the fallback):** after the Codex run finishes, re-run the same line with `use_codex: never` in a fresh subdir and confirm it implements natively and produces a comparable result. This demonstrates graceful fallback (test-plan item 4b, last box).

**Carry forward**: `./experiments/<slug>/analysis.md` — effect sizes (not just p-values) and a "what the data does NOT support" section.

### Stage 5 — Draft sections (`paper-writer`)

```
Use the writing-lead subagent. Analysis: ./experiments/<slug>/analysis.md. Related work: ./research-output/related-work-draft.md. Hypothesis: "rewind-to-init is not required for LTH at small MLP/MNIST scale". Venue: a general ML workshop short paper.
```

Confirm the framing checkpoint.
**Check**: every number in the draft matches `analysis.md` exactly; claims are hedged to the evidence; limitations are present; the Reviewer-2 report lists the real objections.

---

## Part 3 — Results log (fill this in as you go)

| Stage | Pack | Ran? | Pass? | Notes / surprises |
|---|---|---|---|---|
| 1 | ml-research-assistant | ☐ | ☐ | gap statement sharp? |
| 2 | research-ideation-lab | ☐ | ☐ | did a candidate get killed as already-done w/ citation? |
| 3 | experiment-designer | ☐ | ☐ | pre-registered criteria + power analysis present? |
| 4 (auto) | research-engineer + **Codex** | ☐ | ☐ | **did it delegate to codex exec and review the diff?** |
| 4 (never) | research-engineer native | ☐ | ☐ | fallback produced comparable result? |
| 5 | paper-writer | ☐ | ☐ | numbers match analysis exactly? |

**The suite passes** when Stages 1–5 each clear on this one question carried end to end — and specifically when Stage 4 (auto) shows Codex delegation + diff review working. When that's true:
- Tick **B1** in [launch-readiness.md](launch-readiness.md).
- Update the results matrix in [research-suite-test-plan.md](research-suite-test-plan.md) (esp. row 4b).

---

## If something breaks

- **Stage 4 doesn't delegate to Codex** → `command -v codex` is failing in the shell Claude Code spawns. Re-check Part 0.1; make sure `codex` is on the PATH that the agent's Bash sees (not just your interactive shell).
- **`codex exec` errors / wrong flags** → the engineer reads `codex --help` to find the right subcommand, but versions differ. If it picks wrong, tell it the correct non-interactive invocation for your Codex version.
- **A stage can't find the previous file** → check the carry-forward path; pass the exact filename (slugs vary). Stages 3–5 take an explicit path argument for this reason.
- **torch missing / too heavy** → tell the research-engineer "implement the MLP in numpy only." MNIST + a 2-layer MLP is fine without a DL framework.
- **A long run dies partway** → the engineer reports what completed and where partial artifacts are; it won't silently restart. Re-point Stage 5 at whatever analysis exists.

---

## Using your own question instead

Swap the topic string in Stage 1 and let Stages 2–5 follow the files. Keep two properties or you lose the point of the test:
1. **Real literature exists** (so Stage 1 has something to find).
2. **The experiment needs real code but light compute** (so Stage 4 actually delegates to Codex without costing hours). Good fits: a small ablation on a small dataset (label smoothing vs. accuracy/calibration on CIFAR-10; warmup schedules on a tiny transformer; optimizer comparisons on MNIST). Avoid anything that needs a large model or a multi-hour run for a *validation* pass.

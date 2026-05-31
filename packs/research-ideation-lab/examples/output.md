# Example output

**This is a real run** on the lottery-ticket-at-LLM-scale gap. The generator produced 12 candidates; the critic killed 7 (4 as already-done with citations) and sharpened 5; the lead shortlisted 4 + a companion and recommended one.

## `./research-output/hypothesis-shortlist.md` (excerpt — 2 of the shortlisted hypotheses)

```markdown
## #1 — Rewinding necessity is monotone in scale for transformer LMs  (Incremental · mechanism)
**Falsifiable claim:** For decoder-only LMs, the minimal rewind fraction t* needed
for an IMP subnetwork to *match* the dense model (≥50% sparsity, retrained in
isolation) is > 0 and *increases* across 160M → 410M → 1.4B (Pythia).
**Disconfirmed if** t* is flat/decreasing with scale, or if t*=0 (pure init) already
matches at 1.4B.

- **Why it matters:** Converts the field's central open question — "is the rewinding
  requirement a fixed law of scale?" — into a directly measured curve on the
  architecture that actually matters.
- **Novelty:** Medium. Closest prior work: Frankle et al., *Linear Mode Connectivity
  and the LTH* (rewind point grows 3%→20% LeNet→ResNet-50, vision only)
  [arxiv.org/abs/1912.05671]; *Predictability of Pruning Across Scales* (scaling law
  for pruned error, vision only) [arxiv.org/abs/2006.10621]. Neither measures the
  rewind *point* on transformer LMs across a scale ladder.
- **Feasibility:** Medium. Pythia provides matched dense checkpoints + a clean scale
  ladder; expense is the isolation retrains per (scale × sparsity × rewind-point) cell.
- **What would kill it:** A counterexample where a lower rewind point matches as well
  as a higher one, or t*=0 matching at 1.4B.
- **First experiment:** At 410M only, IMP to 60% sparsity; compare isolation-retrain
  matching at t*=0 vs t*=5%. If t=0 already matches, the whole "rewinding necessary at
  scale" premise is falsified for ~the cost of two retrains.

## #2 — Init-0 tickets exist at LLM scale, but their sparsity ceiling shrinks with scale  (Contrarian · assumption)
**Falsifiable claim:** Trainable-from-init (t=0) matching subnetworks DO exist for ≥1B
LMs, but the max sparsity at which they match *decreases* with scale (~80% at 160M →
~40% at 1.4B). **Disconfirmed if** the max init-0 matching sparsity is flat/rising, or
if no init-0 ticket matches at 1.4B.
- **Novelty:** Medium-High. *Essential Sparsity* (NeurIPS 2023) documents a post-hoc
  sparsity cliff but never retrains from init — confirmed via its abstract that it is
  one-shot post-hoc only. The init-trainability-vs-scale curve is untested.
- **First experiment:** Test init-0 matching at 70% sparsity at 160M vs 1.4B. If 1.4B
  matches as well as 160M, the shrinking-ceiling claim dies.
```

## Recommendation (the lead's pick)

> Take **#1** into experiment design — its first experiment (410M, one sparsity, t=0 vs
> t=5%) can falsify the entire rewinding-at-scale narrative for the cost of two retrains
> before anyone spends 1.4B-scale compute. Both outcomes publish: monotone-rising t* =
> first transformer-LM rewind scaling law; flat/decreasing = the vision "7% rule" is an
> artifact at LM scale. It's also the spine the others branch from.

## `./research-output/idea-log.md` — sample prior-art kills (with citations)

```markdown
### H6 — A sharp sparsity phase transition exists for LLMs  [Moonshot · measurement] — KILLED (already done)
KILL REASON: Essentially shown by Jaiswal et al., "The Emergence of Essential Sparsity…",
NeurIPS 2023 [arxiv.org/abs/2306.03805] — defines exactly this "sharp dropping point."
The cliff's *existence* is settled; only trainability-from-init at the cliff remains
open, and that's captured by the surviving H2. (Verified post-hoc-only via the abstract
fetch — which is also what kept H2 alive.)

### H7 — MoE experts are themselves lottery tickets  [Cross-domain · transfer] — KILLED (already done)
KILL REASON: Preempted by the routing-lottery / adaptive-subnetwork line and
cluster-driven expert pruning — expert-level ticket-finding with retraining is taken.

### H11 — Early-bird tickets emerge at a fixed token budget independent of scale — KILLED (already done)
KILL REASON: Early-bird tickets in transformers already established (GPT-2 early-bird
work); the only fresh twist (constant-vs-scale token budget) is subsumed by H1.
```

## Why this was a good shortlist (not filler)

- The **prior-art check did real work**: it killed 4 candidates that looked novel until search surfaced near-exact papers — and the fetch-before-kill discipline flipped one title-match from "kill the good idea" to "kill the redundant one."
- Every survivor has a **named closest prior work** and the axis on which it differs — "here's the paper it's adjacent to," not "we think it's novel."
- Every survivor has a **cheap killer first experiment** — the researcher can act Monday.
- The recommended hypothesis is specific enough to hand straight to the experiment-designer pack.

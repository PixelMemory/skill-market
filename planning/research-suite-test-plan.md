# Research Suite — End-to-End Test Plan

> **What this is**: the chained recipe to verify the research suite works as a pipeline, not just as five separate packs. Each stage's output is the next stage's input.
> **Read when**: before promoting the suite from "authored" to "tested," and before publish.
> **Companion**: `planning/test-plan.md` (the original 3-pack plan).

The suite: **research-assistant → research-ideation-lab → experiment-designer → research-engineer → paper-writer**.

Stages 3 (experiment-designer) and 5 (paper-writer) are authored by Codex per `CODEX_TASKS.md`; include them once they land.

---

## Setup (once)

```bash
mkdir -p ~/research-suite-test && cd ~/research-suite-test
git init -q
export PATH="/Users/felixhao/.nvm/versions/node/v19.6.0/bin:$PATH"
# Install the suite from local packs
for p in ml-research-assistant research-ideation-lab experiment-designer research-engineer paper-writer; do
  node /Users/felixhao/code/Skill_market/cli/bin/skill-market.js install \
    /Users/felixhao/code/Skill_market/packs/$p ~/research-suite-test --local --force --no-telemetry 2>/dev/null \
    || echo "skip $p (not built yet)"
done
cd ~/research-suite-test && claude
```

Pick **one real research question** you actually care about and carry it through all five stages. The suite's value is the hand-off; testing stages in isolation misses the point.

---

## Stage 1 — `ml-research-assistant` (literature)

**Pre-req**: web search + web fetch enabled.

> Use the synthesis-manager subagent to do a literature review on "<your topic>", ~8 candidates, deep-read 4.

**What good looks like (the v0.2 professor-grade features):**
- [ ] Paper list tags **seminal vs derivative** and includes foundational works even if older than the time window
- [ ] The finder's note names the **citation lineage** (which 1-2 papers anchor the field)
- [ ] Each per-paper summary has a **Rigor & credibility** rating with a real reason (fair baselines? gains within noise?)
- [ ] Each summary marks the paper **foundational or incremental**
- [ ] `related-work-draft.md` **names 2-4 schools of thought**, not a paper-by-paper list
- [ ] It **surfaces contradictions** between papers (credibility-weighted)
- [ ] It ends with a **sharp, falsifiable gap statement** — specific enough to generate hypotheses from

**Carry forward**: `./research-output/related-work-draft.md` (the gap).

---

## Stage 2 — `research-ideation-lab` (hypotheses)

> Use the ideation-lead subagent. Topic: "<your topic>". Gap analysis: ./research-output/related-work-draft.md. Risk appetite: balanced.

**What good looks like:**
- [ ] The lead **reframes the gap** crisply and checkpoints on risk appetite
- [ ] The candidate set spans **all four buckets** (incremental / cross-domain / contrarian / moonshot)
- [ ] The critic runs **real web prior-art checks** and cites the closest prior work for each survivor
- [ ] Every shortlisted hypothesis is **falsifiable** with a stated disconfirming result
- [ ] Each has a **killer first experiment** (one sentence, cheap)
- [ ] At least one candidate is **killed for being already-done** (with citation) — proves the prior-art check works

**Carry forward**: the recommended hypothesis from `./research-output/hypothesis-shortlist.md`.

---

## Stage 3 — `experiment-designer` (protocol) — *Codex-authored, test once built*

> Use the experiment-lead subagent. Hypothesis: "<recommended hypothesis>". Compute budget: single-gpu.

**What good looks like:**
- [ ] Success/failure criteria stated **before** any data (pre-registration discipline)
- [ ] A **power analysis** (how many seeds/samples to detect the expected effect)
- [ ] **Named, fair baselines** (the design-critic explicitly checks for strawmen)
- [ ] Confounds identified and controlled
- [ ] Output schema matches what `research-engineer` consumes (datasets, baselines, metrics, ablations)

**Carry forward**: `./experiments/protocol-<slug>.md`.

---

## Stage 4 — `research-engineer` (code + runs + analysis)

**Two paths to test:**

### 4a. Native path (no Codex) — *fully testable by anyone*

> Use the research-engineer subagent. Protocol: ./experiments/protocol-<slug>.md. Compute budget: laptop-cpu. use_codex: never.

- [ ] Creates reproducibility scaffolding (config with pinned seed, pinned requirements, structured runs/ dir) **before** writing experiment code
- [ ] Runs a **smoke test first** (tiny subset/epoch)
- [ ] **Checkpoints with the full-run cost estimate** before the real run
- [ ] Writes outputs to `runs/<timestamp>/` with the exact config
- [ ] `analysis.md` reports effect sizes (not just p-values) and has a **"what the data does NOT support"** section

### 4b. Codex-delegation path — *needs YOUR environment*

**Pre-req**: the OpenAI Codex CLI installed and authenticated (`command -v codex`).

> Use the research-engineer subagent. Protocol: ./experiments/protocol-<slug>.md. Compute budget: single-gpu. use_codex: auto.

- [ ] The implementation-engineer **detects Codex** and delegates heavy units to `codex exec`
- [ ] It **reviews every diff** Codex produces (you should see it run `git diff` and accept/reject)
- [ ] It **rejects scope creep** if Codex touches unrelated files
- [ ] The novel/contribution code is built natively (tight control), boilerplate delegated
- [ ] Falls back gracefully if you run the same with `use_codex: never`

> This path is the pack's headline feature and the one piece the in-house dogfood could not exercise (no Codex auth in-session). Worth 30 minutes on a tiny real experiment.

**Carry forward**: `./experiments/<slug>/analysis.md`.

---

## Stage 5 — `paper-writer` (drafting) — *Codex-authored, test once built*

> Use the writing-lead subagent. Analysis: ./experiments/<slug>/analysis.md. Related work: ./research-output/related-work-draft.md.

**What good looks like:**
- [ ] Every number in the draft **matches the analysis report exactly** (no inflation)
- [ ] Claims **hedged to the evidence** (mirrors the analysis's "does NOT support")
- [ ] Limitations from the analysis are **present, not hidden**
- [ ] The reviewer-2 report lists the **real objections** a tough reviewer would raise

---

## Results matrix

| Stage | Pack | Tested? | Pass/Fail | Notes |
|---|---|---|---|---|
| 1 | ml-research-assistant | ◐ in-house dogfood | | citation lineage / rigor / gap verified |
| 2 | research-ideation-lab | ◐ in-house dogfood | | prior-art kill verified |
| 3 | experiment-designer | ☐ | | build via Codex first |
| 4a | research-engineer (native) | ◐ in-house dogfood | | scaffolding + smoke + analysis verified |
| 4b | research-engineer (Codex) | ☐ needs your env | | **the headline feature — test this** |
| 5 | paper-writer | ☐ | | build via Codex first |

The suite is "tested" when stages 1-5 each pass on one real question carried end to end — especially 4b, the Codex path.

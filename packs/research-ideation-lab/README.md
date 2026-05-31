# Research Ideation Lab

The "ideation" stage of the research suite. Hand it a research gap; it returns a ranked shortlist of novel, falsifiable hypotheses — each with why it matters, what would kill it, and the first experiment to run.

It's built around a tension every good research group has: a generator who throws out wild ideas, and a skeptical advisor who kills the ones that are already done, untestable, or hopeless. You get the survivors.

## The team

| Agent | Role | Does |
|---|---|---|
| **ideation-lead** | manager | Frames the gap, sets risk appetite with you, runs generation → critique, picks the shortlist, recommends one to pursue |
| **idea-generator** | worker | Produces a wide, diverse candidate set (incremental / cross-domain / contrarian / moonshot). Breadth, not judgment |
| **idea-critic** | worker | The skeptical advisor. Scores novelty (with web prior-art checks), falsifiability, feasibility, impact; kills non-starters; writes the killer experiment |

## What you give it

| Input | Required | What it is |
|---|---|---|
| `topic` | yes | The research area. Specific beats broad |
| `gap_analysis_path` | no | A literature gap analysis (e.g. `related-work-draft.md` from ml-research-assistant). Grounds the ideas |
| `num_hypotheses` | no | Candidates to generate before pruning (default 12) |
| `risk_appetite` | no | `incremental` / `balanced` (default) / `moonshot` |

## What you get back

- **`research-output/hypothesis-shortlist.md`** — 3-5 ranked hypotheses, each with novelty/feasibility/falsifiability, why-it-matters, what-would-kill-it, and a one-line first experiment
- **`research-output/idea-log.md`** — the full candidate set with the critic's scores, for the record
- A recommendation: the single hypothesis to take into experiment design

## Compatibility

| Platform | Status | Notes |
|---|---|---|
| Claude Code | ✓ Supported | Needs web search + web fetch (for the critic's prior-art checks) |
| GPT | Supported (untested) | Manual-paste Custom GPT variant. Browsing improves prior-art checks; without browsing, novelty is marked best-effort. |

## Installing

```bash
npx skillmarket install research-ideation-lab <your-project>
npx skillmarket install research-ideation-lab <your-project> --platform gpt
```

or the shell installer:

```bash
./install/install-pack.sh packs/research-ideation-lab /path/to/your/project
```

## Trying it out

Best paired with a gap analysis from the literature pack:

> Use the ideation-lead subagent. Topic: sample-efficient RL for robotic manipulation. Gap analysis: ./research-output/related-work-draft.md. Risk appetite: balanced.

Or cold from a topic (the lead will flag the gap as provisional and suggest a literature pass first).

## Where it sits in the research suite

```
research-assistant  →  [ research-ideation-lab ]  →  experiment-designer  →  research-engineer  →  paper-writer
   (literature)            (hypotheses)                 (protocol)             (code + runs)         (drafting)
```

The shortlist's recommended hypothesis is the natural input to `experiment-designer`.

## What it isn't

- **Not a literature reviewer.** It assumes the gap is found; feed it one from `research-assistant` for grounded ideas. Without a gap analysis it works, but flags the output as topic-derived.
- **Not a guarantee of novelty.** The critic checks prior art with focused web search, not an exhaustive survey — verify before you commit a year.
- **Not a substitute for taste.** It surfaces and stress-tests options; which problem is *worth* solving is still your call.

## Honest limits

- The novelty check is as good as the public web and the search queries — niche or very recent prior art can slip through. The critic flags low-confidence novelty calls.
- "Moonshot" ideas are, by definition, mostly wrong. The pack's value there is forcing falsifiability, not promising the moonshot pays off.

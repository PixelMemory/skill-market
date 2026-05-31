# Research Assistant for ML Papers

A three-agent team that does a **professor-grade** literature review — not just summaries, but a genuine gap analysis. Give it a topic; get back an annotated paper list (with citation lineage), rigor-aware per-paper summaries, a related-work draft that names the schools of thought and states the open gap, and a BibTeX bibliography.

> **Reference pack.** This pack is published as the flagship example of the [Skill Pack v1.0 format](../../spec/PACK_FORMAT.md). It is intentionally over-documented so other creators have a model to copy.

> **Literature stage of the research suite.** Its gap statement is the natural input to [research-ideation-lab](../research-ideation-lab/). The full suite: **research-assistant** → research-ideation-lab → experiment-designer → research-engineer → paper-writer.

## What it does (v0.2 — professor-grade)

You ask: *"Help me do a literature review on Constitutional AI methods for LLM alignment."*

The pack:

1. **Asks one round of clarifying questions** — time range, paper count, sub-questions.
2. **Searches** arXiv (via search) and Semantic Scholar (via API), ranks candidates, and **traces citation lineage** — flagging the seminal anchors vs. derivative refinements, even when the seminal work predates your time window.
3. **Confirms the paper list with you** before spending tokens on deep reading.
4. **Deep-reads each confirmed paper** — extracts problem, method, setup, results, **plus a rigor/credibility assessment** (fair baselines? gains within noise? test-set tuning?) and whether the work is foundational or incremental.
5. **Confirms the synthesis angle with you** — chronological, thematic, or contrastive.
6. **Drafts a related-work section** that names the 2-4 schools of thought, surfaces contradictions between papers (weighted by credibility), and **states the gap as a sharp, defensible claim** — specific enough to generate hypotheses from.
7. **Generates a BibTeX bibliography** with matching citation keys.

You get four files in `./research-output/`:

```
research-output/
├── paper-list.md              # ~30 candidates ranked, ~10 marked for deep read
├── summaries/                 # One markdown summary per deep-read paper
│   ├── bai-2022-constitutional-ai.md
│   ├── ouyang-2022-instructgpt.md
│   └── ...
├── related-work-draft.md      # 600–1200 word draft section
└── references.bib             # BibTeX entries
```

## The team

| Agent | Role | What it does |
|---|---|---|
| `synthesis-manager` | Manager (user-facing) | Scopes the work, delegates to the workers, checkpoints with you, composes outputs |
| `paper-finder` | Worker | Searches arXiv + Semantic Scholar, ranks and annotates candidates |
| `paper-analyst` | Worker | Reads ONE paper deeply, returns a structured summary |

You only talk to the manager. The workers are invoked behind the scenes via Claude Code's subagent system.

## What you give it

| Input | Required | Default | Example |
|---|---|---|---|
| `research_topic` | Yes | — | "Constitutional AI methods for LLM alignment" |
| `num_papers` | No | 10 | 15 |
| `time_range` | No | "last 2 years" | "since 2020" |
| `include_preprints` | No | true | false |

## Compatibility

| Platform | Status | Notes |
|---|---|---|
| Claude Code | ✓ Supported | Recommended: Sonnet 4.5+. Requires web search + web fetch tools. |
| GPT | Supported (untested) | Manual-paste Custom GPT variant. Uses one conversation for paper discovery, screening, summaries, and synthesis. |
| Others | — | Not yet supported. |

## Installing

From the repo root:

```bash
npx skillmarket install ml-research-assistant <your-project>
npx skillmarket install ml-research-assistant <your-project> --platform gpt
```

or the shell installer:

```bash
./install/install-pack.sh packs/ml-research-assistant /path/to/your/claude/project
```

The Claude Code install copies the three agent files into
`<your-project>/.claude/agents/`. The GPT install exports a paste-ready
instructions file under `skill-market-exports/ml-research-assistant/`.

## Trying it out

After installing, open your Claude Code project and say:

> Have the synthesis manager help me do a literature review on **\<your topic\>**.

The manager will take it from there.

## Why this pack is structured this way

A few design choices worth noting if you're building your own pack:

- **Manager + workers, not one big prompt.** Each worker has one job, one tool set, one output format. Easier to maintain, easier to debug when something goes wrong, and the manager's reasoning stays focused on coordination rather than execution.
- **Two human checkpoints.** Discovery → confirm → deep reading, then summaries → confirm angle → draft. Both are 30-second pauses that save 10-minute reruns.
- **Strict output templates per worker.** The finder and analyst output markdown in fixed formats so the manager can parse them reliably. Avoid free-form worker outputs in multi-agent packs.
- **Hard rules at the end of each prompt.** Things like "do not invent citations" or "one paper per invocation" — explicit prohibitions catch the common failure modes.

See [`../../spec/PACK_FORMAT.md`](../../spec/PACK_FORMAT.md) for the full format spec.

## Limitations

- Only as good as arXiv + Semantic Scholar. Won't find papers behind closed venues that don't crosspost.
- Paywalled papers may be skipped if the PDF isn't accessible.
- The draft is genuinely a *draft* — designed to be edited, not pasted as-is. Don't submit it to a conference unread.
- English-language papers only in v0.1.

## Version

`0.1.0` — initial reference release. Tested on Claude Sonnet 4.5 with web search and web fetch.

## License

Apache-2.0. Fork it, adapt it, use it as the starting point for your own packs.

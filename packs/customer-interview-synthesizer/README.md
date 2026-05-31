# Customer Interview Synthesizer

A three-agent team that turns a folder of customer interview transcripts into a synthesis report you'd actually share with your team.

The pain it solves: synthesizing 8–20 interviews by hand takes a PM 1–2 days, and the result is usually thinner than it should be because attention drops in the middle. This pack runs the analysis in parallel (one analyst per transcript), then a writer composes the cross-interview view — themes ranked by signal strength, counter-evidence, opportunities. Every claim traces back to a quote with line offsets.

## How it works

| Agent | Role | Does |
|---|---|---|
| **synthesis-coordinator** | manager | Confirms the file list + research question, dispatches the analysts in parallel, pauses for theme review, dispatches the writer |
| **interview-analyst** | worker (×N) | Reads one transcript. Extracts: who was interviewed, top-of-mind pains, workarounds, explicit requests, hesitations. Every claim cites a quote |
| **synthesis-writer** | worker (×1) | Reads all analyst notes. Composes the report: themes ranked by signal, counter-evidence, opportunities, outliers |

## What you give it

| Input | Required | What it is |
|---|---|---|
| `transcripts_dir` | yes | A directory with one `.md` or `.txt` file per interview. Zoom/Otter/Fireflies-style speaker-labeled transcripts work well |
| `research_question` | no | A focusing question. With it, themes weight toward relevance. Without it, the report covers what emerges |
| `max_themes` | no | Cap on themes in the final report (default 7). Forces prioritization |

## What you get back

- **`synthesis/<date>-report.md`** — the synthesis. Themes ranked by signal strength, counter-evidence per theme, opportunities ranked by signal+feasibility, an "outliers" section for things one person said strongly
- **`synthesis/notes/<transcript-name>.md`** — one analyst note per transcript. Useful for tracing a quote back to its source, or for re-running the synthesis later with different focus
- The full report pasted inline so you can skim without opening the file

## Compatibility

| Platform | Status | Notes |
|---|---|---|
| Claude Code | ✓ Supported | Just needs file read/write |
| GPT | Supported (untested) | Manual-paste Custom GPT variant for pasted or uploaded transcripts. |

## Installing

```bash
npx skillmarket install customer-interview-synthesizer <your-project>
npx skillmarket install customer-interview-synthesizer <your-project> --platform gpt
```

or the shell installer:

```bash
./install/install-pack.sh packs/customer-interview-synthesizer /path/to/your/project
```

The GPT install exports a paste-ready instructions file under
`skill-market-exports/customer-interview-synthesizer/`.

## Trying it out

After installing, drop your transcripts in a directory:

```
project/
└── interviews/
    └── 2026-Q2/
        ├── 2026-04-15-acme-corp.md
        ├── 2026-04-16-beta-co.md
        └── ... (N more)
```

Then in Claude Code:

> Use the synthesis-coordinator subagent. Transcripts: ./interviews/2026-Q2/. Research question: why are users churning between months 2 and 3?

The coordinator will confirm the file list, dispatch parallel analysts, pause for theme review, then write.

## Quality bar the pack enforces

- **Every claim has a quote.** "Users want X" is meaningless without quotes; the analysts won't write it without one.
- **Counter-evidence is highlighted, not buried.** Each theme in the final report has a "but also" section if any analyst note disagreed.
- **Signal strength is honest.** A theme that appears in 12/14 interviews ranks higher than one that appears in 4/14, *unless* the 4 mentions are dramatically stronger — in which case the writer says so.
- **No invention.** If only one person said something, it goes in "outliers," not "themes."

## What it isn't

- **Not interview-doer.** This pack doesn't run interviews; it synthesizes transcripts you already have.
- **Not a research strategist.** It synthesizes what the interviews said, not what to do next. The "Opportunities" section is light — your team decides.
- **Not a transcriber.** Feed it transcripts, not audio.

## Limits to know about

- Pack works best with **8–25 transcripts**. Below 8, you don't really need synthesis (just read them). Above 25, the synthesis writer's context window is the bottleneck — the pack will warn and suggest you chunk the corpus.
- Long transcripts (90+ minutes) will be read in full. Token cost scales with corpus size. For an 8-interview corpus of ~45 minutes each, expect ~80K-150K tokens of model usage.
- The analyst tags speakers from labels in the transcript. If your transcript doesn't label speakers, the analyst will mark quotes as "unattributed" and proceed.

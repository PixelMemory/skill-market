# Paper Writer

A three-agent academic writing team that turns an experiment analysis report into source-faithful draft paper sections. It is the final stage of the research suite: **ml-research-assistant** produces related work, **research-engineer** produces results, and this pack drafts the paper while keeping claims bounded to the evidence.

## What it does

You point it at an `analysis.md` and optionally a related-work draft. The pack:

1. Reads exact results, limitations, and reproducibility details.
2. Confirms venue, length, requested sections, and claim framing once.
3. Drafts Methods, Results, Related Work, Abstract, Introduction, and Limitations as requested.
4. Runs an adversarial `reviewer-2` pass to catch overclaims, number mismatches, missing limitations, citation problems, and reproducibility gaps.
5. Writes sections under `./paper/` plus `./paper/reviewer-2-report.md`.

## The team

| Agent | Role | What it does |
|---|---|---|
| `writing-lead` | Manager | Reads sources, confirms framing, coordinates drafting and review, writes files |
| `section-drafter` | Worker | Drafts requested sections with exact numbers and supplied citations only |
| `reviewer-2` | Worker | Cross-checks claims, numbers, limitations, citations, and methods detail |

## What you give it

| Input | Required | Default | Example |
|---|---|---|---|
| `analysis_path` | Yes | - | `./experiments/contrastive-aux-loss/analysis.md` |
| `related_work_path` | No | - | `./research-output/related-work-draft.md` |
| `hypothesis` | No | - | "Auxiliary contrastive loss improves low-data sample efficiency" |
| `venue` | No | general academic draft | "NeurIPS workshop, 4 pages" |
| `sections` | No | `all` | "methods, results, abstract" |

## What you get back

```text
paper/
├── abstract.md
├── introduction.md
├── related-work.md
├── methods.md
├── results.md
├── limitations.md
└── reviewer-2-report.md
```

Only requested sections are written. Each section includes source-check comments so the researcher can trace numbers and citation keys.

## Compatibility

| Platform | Status | Notes |
|---|---|---|
| Claude Code | Supported | Reads local markdown source files and writes draft sections under `./paper/`. |
| GPT | Supported (untested) | Manual-paste Custom GPT variant for pasted analysis and related-work notes. |

## Installing

From the repo root:

```bash
npx skillmarket install paper-writer <your-project>
npx skillmarket install paper-writer <your-project> --platform gpt
```

or the shell installer:

```bash
./install/install-pack.sh packs/paper-writer /path/to/your/claude/project
```

## Trying it out

After installing, open your Claude Code project and say:

> Use the writing-lead subagent. analysis_path: ./experiments/contrastive-aux-loss/analysis.md. related_work_path: ./research-output/related-work-draft.md. venue: NeurIPS workshop, 4 pages. sections: abstract, methods, results, limitations.

## Edge cases

- If a number is absent from `analysis.md`, the draft leaves a TODO instead of inventing it.
- If related-work citation keys are missing, citation placeholders are explicit TODOs.
- If the analysis reports a null result, the draft says so.
- This pack drafts sections; it does not guarantee venue acceptance or perform new analysis.

## Version

`0.1.0` — initial research-suite writing stage.

## License

Apache-2.0.

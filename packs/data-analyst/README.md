# Data Analyst

A solo analysis agent for local tabular data. Give it a CSV, TSV, or parquet file plus a question; it loads the data with pandas, audits data quality, answers the question, generates 2-4 honest figures, and writes a findings report.

## What it does

The pack:

1. Checks the file and loads it with pandas.
2. Reports shape, column types, missingness, duplicates, distributions, and outliers.
3. Runs the analysis needed for the user's question.
4. Generates 2-4 labeled figures.
5. Writes `./analysis/<slug>/findings.md`.
6. States what the data supports and what it cannot answer.

## What you give it

| Input | Required | Default | Example |
|---|---|---|---|
| `data_path` | Yes | - | `./data/activation_events.csv` |
| `question` | Yes | - | "Which onboarding step is most associated with 30-day retention?" |
| `save_report` | No | `true` | `true` |

## What you get back

```text
analysis/<slug>/
├── findings.md
└── figures/
    ├── figure-1.png
    ├── figure-2.png
    └── ...
```

The report includes executive summary, data-quality caveats, methods, tables, figure captions, supported findings, unsupported questions, and reproducibility commands.

## Compatibility

| Platform | Status | Notes |
|---|---|---|
| Claude Code | Supported | Requires Bash with Python/pandas available. |
| GPT | Supported (untested) | Manual-paste Custom GPT variant for uploaded tabular data. Requires Advanced Data Analysis / Code Interpreter. |

## Installing

From the repo root:

```bash
npx skillmarket install data-analyst <your-project>
npx skillmarket install data-analyst <your-project> --platform gpt
```

or the shell installer:

```bash
./install/install-pack.sh packs/data-analyst /path/to/your/claude/project
```

## Trying it out

After installing, open your Claude Code project and say:

> Use the data-analyst subagent. data_path: ./data/activation_events.csv. question: "Which onboarding step is most associated with 30-day retention?"

## Edge cases

- If the dataset lacks the fields needed to answer the question, the report says so.
- If the data is observational, the report avoids causal language.
- If parquet support is missing locally, the agent reports the dependency gap.
- It does not connect to databases or dashboards; use exported tabular files.

## Version

`0.1.0` — initial solo data-analysis pack.

## License

Apache-2.0.

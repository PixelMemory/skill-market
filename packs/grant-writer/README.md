# Grant Writer

A three-agent grant-writing team for researchers, founders, and nonprofit staff. It reads your project description and the funder call, fetches the published criteria, drafts core narrative sections, and produces a criteria-alignment report with candid gaps.

## What it does

The pack:

1. Reads your project description or local brief.
2. Fetches the official funder call, eligibility rules, and review criteria.
3. Confirms fit, length, and missing source materials once.
4. Drafts narrative sections such as significance, innovation, approach, evaluation, team capacity, broader impacts, and budget narrative notes.
5. Reviews the draft against the funder's criteria.
6. Writes `./grant/grant-draft.md` and `./grant/criteria-alignment.md`.

It does not invent preliminary results, budget numbers, partners, citations, or impact metrics. Missing evidence becomes a visible TODO.

## The team

| Agent | Role | What it does |
|---|---|---|
| `grant-lead` | Manager | Reads project facts, fetches criteria, confirms fit, coordinates drafting and review |
| `narrative-drafter` | Worker | Drafts sections using supplied facts and funder language |
| `reviewer` | Worker | Checks criteria alignment, eligibility, fit, unsupported claims, and missing evidence |

## What you give it

| Input | Required | Default | Example |
|---|---|---|---|
| `project_description` | Yes | - | `./grant/project-brief.md` |
| `funder_or_call` | Yes | - | "NSF Smart and Connected Communities" |
| `length_limit` | No | discovered from call if available | "2 pages, about 1200 words" |

## What you get back

```text
grant/
├── grant-draft.md
└── criteria-alignment.md
```

The alignment report maps the draft to the funder's criteria, lists unsupported claims, flags missing user-supplied data, and gives a submission-readiness judgment.

## Compatibility

| Platform | Status | Notes |
|---|---|---|
| Claude Code | Supported | Requires web search/fetch to read the official call and criteria. |
| GPT | Supported (untested) | Manual-paste Custom GPT variant. Works from pasted project facts and funder criteria; browsing is optional. |

## Installing

From the repo root:

```bash
npx skillmarket install grant-writer <your-project>
npx skillmarket install grant-writer <your-project> --platform gpt
```

or the shell installer:

```bash
./install/install-pack.sh packs/grant-writer /path/to/your/claude/project
```

## Trying it out

After installing, open your Claude Code project and say:

> Use the grant-lead subagent. project_description: ./grant/project-brief.md. funder_or_call: "NSF Smart and Connected Communities". length_limit: "2 pages".

## Edge cases

- If the official criteria cannot be found, the report says so and treats alignment as provisional.
- If the project appears ineligible or weak-fit, the lead says so before drafting.
- If preliminary data is missing, the draft uses `TODO(user): ...` markers.
- This pack drafts and reviews text; it does not submit applications or fill grant portals.

## Version

`0.1.0` — initial grant-writing pack.

## License

Apache-2.0.

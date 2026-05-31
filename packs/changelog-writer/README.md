# Changelog Writer

A single-agent changelog writer for the maintainer who keeps forgetting to update CHANGELOG.md until release day.

Give it a target version. It figures out the commit range, classifies the changes, rewrites them in user-facing language, and prepends the entry to CHANGELOG.md (creating one if it doesn't exist) following the [Keep-a-Changelog](https://keepachangelog.com/en/1.1.0/) convention.

## What you give it

| Input | Required | What it is |
|---|---|---|
| `version` | yes | SemVer version of the release, e.g. `1.3.0` |
| `ref_range` | no | Git range, e.g. `v1.2.0..HEAD`. Defaults to "since the last tag" |
| `release_date` | no | ISO date for the header. Defaults to today UTC |

## What you get back

- A new entry prepended to `CHANGELOG.md` (or a new file if none existed).
- The rendered entry printed inline so you can skim it without opening the file.

## Compatibility

| Platform | Status | Notes |
|---|---|---|
| Claude Code | ✓ Supported | Requires shell + read/write file access |
| GPT | Supported (untested) | Manual-paste Custom GPT variant. Works from pasted logs, PR titles, diffs, or uploaded changelog files. |

## Optional MCP servers

None required. Pure-git workflow over the local shell.

## Installing

From the repo root:

```bash
npx skillmarket install changelog-writer <your-project>
npx skillmarket install changelog-writer <your-project> --platform gpt
```

or the shell installer (no npm needed):

```bash
./install/install-pack.sh packs/changelog-writer /path/to/your/project
```

The Claude Code install copies one agent file (`changelog-writer.md`) into
`<your-project>/.claude/agents/`. The GPT install exports a paste-ready
instructions file under `skill-market-exports/changelog-writer/`.

## Trying it out

After installing, open your project in Claude Code and say:

> Use the changelog-writer subagent to write the entry for version 1.3.0.

The agent will figure out the range from your last git tag, classify the commits, and produce a clean entry.

## What it filters out

The agent ignores noise so you don't have to:

- Merge commits with no body
- Dependabot / Renovate bumps (unless they're user-facing changes)
- "WIP", "fix typo", "address review comments" style commits
- Reverts that were themselves reverted

If you want to override (e.g., include all Dependabot bumps under `Security`), tell the agent so when you invoke it.

## Quality bar

The agent will refuse to invent changes it can't see in the diff. If a commit message is opaque (`fix bug`), the agent reads the diff to understand what changed before writing the entry. If even that doesn't help, it lists the commit under a `### Uncategorized` section so you can fill it in by hand.

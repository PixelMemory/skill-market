# Meeting Notes Processor

A three-agent team that turns a raw meeting transcript into a polished Notion page with summary, decisions, and tracked action items, then optionally announces it in Slack. Designed for the recurring office workflow of "meeting ends → someone has to write it up." Replaces that someone.

> **Reference pack.** Third reference example for the [Skill Pack v1.0 format](../../spec/PACK_FORMAT.md). Demonstrates the **required MCP server** pattern, **optional MCP server** pattern, and a real office-automation use case.

## What it does

You ask: *"Process the transcript at `./transcripts/2026-05-15-product-review.txt` and post it under our 'Meeting Notes' page in Notion."*

The pack:

1. **Verifies the transcript and Notion target** in one round of questions.
2. **Dispatches two workers in parallel:**
   - `summary-writer` extracts a 3-5 sentence executive summary, the decisions reached, and open questions.
   - `action-extractor` pulls every action item with an assignee, due date, and confidence rating.
3. **Composes the final Notion page** combining everything in a structured layout.
4. **Confirms with you before publishing** (one mandatory checkpoint — Notion edits are hard to undo).
5. **Publishes to Notion** via the Notion MCP server, creating a new page under the parent you specified.
6. **Writes a local markdown backup** to `./meeting-notes/<date>-<slug>.md`.
7. **Optionally posts to Slack** if a channel was specified and the Slack MCP is configured.

You get:

- A clean Notion page with summary, decisions, action checkboxes, and open questions
- A local markdown backup (in case Notion is later edited or archived)
- An optional Slack announcement linking back to the Notion page
- A confidence rating on each action item so you can sanity-check the inferences

## The team

| Agent | Role | What it does |
|---|---|---|
| `notes-coordinator` | Manager (user-facing) | Verifies inputs, dispatches workers in parallel, composes the final page, publishes to Notion, optionally Slacks |
| `summary-writer` | Worker | Reads transcript → executive summary + decisions + open questions |
| `action-extractor` | Worker | Reads transcript → action items with assignee, due date, confidence |

You only talk to the manager. The two workers run in parallel behind the scenes.

## What you give it

| Input | Required | Default | Example |
|---|---|---|---|
| `transcript_path` | Yes | — | `./transcripts/2026-05-15-product-review.txt` |
| `notion_parent_page_id` | Yes | — | `https://www.notion.so/myworkspace/Meeting-Notes-abc123` |
| `meeting_title` | No | inferred from transcript | "Product Review — Q2 Planning" |
| `attendees` | No | inferred from speaker labels | "Sarah, Marcus, Priya, Diego" |
| `post_to_slack_channel` | No | none | `#product` |

## Compatibility

| Platform | Status | Notes |
|---|---|---|
| Claude Code | ✓ Supported | Requires Notion MCP. Optional Slack MCP. |
| GPT | Supported (untested) | Manual-paste Custom GPT variant. Produces Notion-ready notes and Slack-ready copy; does not publish unless the user configures actions. |

## Required: Notion MCP server

This is the only pack in the reference set that **requires** an MCP server. Install it in your project before using:

```bash
claude mcp add notion --transport stdio --command npx --args -y --args @notionhq/notion-mcp-server
```

Then configure your Notion integration token per the [Notion MCP server docs](https://github.com/makenotion/notion-mcp-server). The MCP needs **write** access to the parent page you'll be publishing under.

If the Notion MCP isn't configured when you run the pack, the manager will stop and tell you. You can opt into local-only mode (markdown backup, no Notion publish) if you want.

## Optional: Slack MCP server

For posting announcements after publishing:

```bash
claude mcp add slack --transport stdio --command npx --args -y --args @modelcontextprotocol/server-slack
```

If you don't install it, Slack posting is silently skipped. If you specify a `post_to_slack_channel` but the MCP isn't installed, the manager mentions it in the final report.

## Installing the pack

From the repo root:

```bash
npx skillmarket install meeting-notes-processor <your-project>
npx skillmarket install meeting-notes-processor <your-project> --platform gpt
```

or the shell installer:

```bash
./install/install-pack.sh packs/meeting-notes-processor /path/to/your/claude/project
```

The Claude Code install copies three agent files into
`<your-project>/.claude/agents/`. The GPT install exports a paste-ready
instructions file under `skill-market-exports/meeting-notes-processor/`.

## Trying it out

After installing (and after configuring the Notion MCP):

> Process the meeting transcript at `./transcripts/today.txt`. Notion parent: `https://www.notion.so/myworkspace/Meeting-Notes-abc123`. Title: "Engineering sync". Post to `#eng-updates`.

## Why this pack is structured this way

A few design choices worth noting if you're building your own:

- **Workers run in PARALLEL.** Both workers read the same input independently. The manager dispatches them in a single `Task` invocation. This roughly halves wall-clock time vs. sequential dispatch.
- **One mandatory checkpoint, no others.** Publishing to a shared Notion is irreversible (or messy to reverse), so the manager pauses for confirmation. Everything else commits to defaults to keep the flow tight.
- **Local backup ALWAYS.** Notion pages can be edited, archived, or accidentally deleted. The markdown backup is the durable record.
- **Confidence ratings on action items.** Forces the worker to commit to a confidence level, which makes the user's review faster (high-confidence items can be approved at a glance; low ones get scrutiny).
- **Slack failures are non-fatal.** If Slack posting fails after Notion publishing succeeds, the run is still considered successful. Don't let an optional channel break a primary workflow.

See [`../../spec/PACK_FORMAT.md`](../../spec/PACK_FORMAT.md) for the format spec.

## Limitations

- Transcript quality is the floor on output quality. A garbled Otter transcript with no speaker labels will produce vague action items.
- The Notion MCP needs to be configured per-project, not per-pack — you can't ship Notion credentials in the pack itself.
- The pack assumes one meeting per transcript file. For consecutive back-to-back meetings in the same file, split them first.
- No support yet for video/audio input — bring your own transcription.

## Version

`0.1.0` — initial reference release. Tested on Claude Sonnet 4.5 with the Notion MCP.

## License

Apache-2.0.

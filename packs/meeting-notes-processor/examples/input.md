# Example input

A realistic first message a user would send to the notes-coordinator after installing this pack and configuring the Notion MCP.

---

> Process the transcript at `./transcripts/2026-05-15-product-review.txt`. Notion parent: `https://www.notion.so/myworkspace/Meeting-Notes-abc123`. Title: "Product Review — Q2 Planning". Attendees: Sarah, Marcus, Priya, Diego. Post to `#product`.

---

## What the user expects to happen

1. The manager verifies the transcript file exists and is readable.
2. The manager verifies the Notion MCP is configured. If not, stops and explains.
3. The manager dispatches `summary-writer` and `action-extractor` in parallel.
4. Within ~30-60 seconds, both workers return their structured outputs.
5. The manager composes the final document (summary + decisions + actions + open questions).
6. **Checkpoint:** the manager shows a preview ("about to publish under X, N decisions, M actions, K questions — proceed?") and waits.
7. After confirmation, the manager publishes to Notion, writes the local backup, and (if Slack MCP is available) posts to `#product`.
8. The manager reports back with the Notion URL and local backup path.

Expected wallclock: 1-3 minutes after confirmation.
Expected token use: ~5K-30K depending on transcript length.

## Minimum-effort variant

If the user is in a hurry and trusts the inferences:

> Notes for `./transcripts/today.txt`. Notion parent: `<parent_page_id>`.

The manager fills in the missing pieces (infers title and attendees) and proceeds with one checkpoint before publishing.

## Failure-mode variant

If the Notion MCP isn't configured:

> Process the transcript at `./transcripts/today.txt`. Notion parent: ...

The manager responds:

> The Notion MCP server isn't configured. Add it to your project's `.mcp.json` before running this pack — see https://github.com/makenotion/notion-mcp-server for setup. I can still produce a local markdown backup if you want.

The user can then either configure the MCP, or say "local only" to proceed.

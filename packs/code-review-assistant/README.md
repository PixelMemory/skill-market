# Code Review Assistant

A single-agent code reviewer. Give it a git diff (or a file path, or a GitHub PR URL) — it produces a structured review categorized by severity, with concrete fixes for the blockers and majors.

> **Reference pack.** This pack is published as the second reference example for the [Skill Pack v1.0 format](../../spec/PACK_FORMAT.md). It demonstrates the **solo-agent** shape (one agent, no orchestration) and the **optional MCP server** pattern.

## What it does

You ask: *"Review my last commit."*

The agent:

1. Resolves your target — git ref range, file path, or PR URL — into a diff.
2. Reads each touched file in full for context (not just the diff hunks).
3. Walks the change looking for: correctness bugs, security issues, performance problems, then style (in that priority).
4. Categorizes findings by severity (**blocker / major / minor / nit**).
5. Writes a structured report to `./reviews/<timestamp>-<target-slug>.md`.

Each blocker and major finding includes a concrete suggested fix, not just a complaint.

## When to use it

- Before pushing a feature branch
- As a pre-merge gate on PRs (especially solo / small-team projects without a human reviewer)
- As a second pair of eyes on changes you're uncertain about
- For periodic audits — point it at `HEAD~10..HEAD` to scan the last 10 commits

## When *not* to use it

- This is not a replacement for tests. It will not run your code.
- It will not catch architectural issues that span many files without a clear single-PR locus.
- It is calibrated to be specific and uncertain rather than confident-and-wrong. If you want maximalist nitpicking, use a linter.

## What you give it

| Input | Required | Default | Example |
|---|---|---|---|
| `target` | Yes | — | `HEAD~1..HEAD` or `src/auth.ts` or `https://github.com/owner/repo/pull/123` |
| `focus` | No | `all` | `security` (one of: all, correctness, security, performance, style) |
| `severity_threshold` | No | `nit` | `major` (suppress findings below this severity) |

## Compatibility

| Platform | Status | Notes |
|---|---|---|
| Claude Code | ✓ Supported | Requires shell access for git. GitHub PR URLs require the optional `github` MCP server. |
| GPT | Supported (untested) | Manual-paste Custom GPT variant. Install with `--platform gpt` and paste the exported instructions into the GPT editor. |

## Optional MCP servers

The pack works fully without any MCP servers, using local `git` via the shell. If you want to review **GitHub PRs by URL**, install the github MCP server in your project:

```bash
claude mcp add github --transport stdio --command npx --args @modelcontextprotocol/server-github
```

Without it, you can still review by passing a git ref range from a local clone (which is often what you want anyway).

## Installing

From the repo root:

```bash
npx skillmarket install code-review-assistant <your-project>
npx skillmarket install code-review-assistant <your-project> --platform gpt
```

or the shell installer:

```bash
./install/install-pack.sh packs/code-review-assistant /path/to/your/project
```

The Claude Code install copies one agent file (`code-reviewer.md`) into
`<your-project>/.claude/agents/`. The GPT install exports a paste-ready
instructions file under `skill-market-exports/code-review-assistant/`.

## Trying it out

After installing, open your project in Claude Code and say:

> Have the code reviewer check **`HEAD~1..HEAD`**.

Or with a focus:

> Have the code reviewer do a security review of **`src/**/*.ts`**.

## Why this pack is structured this way

Some design notes worth flagging if you're using this as a template:

- **Solo agent, no orchestration.** When a job is naturally sequential and doesn't have meaningful sub-tasks to parallelize, a single agent is the right shape. Avoid multi-agent designs that don't have a real reason to be multi-agent.
- **Strict severity rubric in the prompt.** Vague severity ("important," "minor") is the most common failure of code-review agents. The prompt defines blocker/major/minor/nit with concrete criteria.
- **Hard rule: every finding cites `file:line`.** Stops the agent from making up vague concerns it can't anchor in real code.
- **Hard rule: every blocker/major includes a fix.** Forces the agent to commit to a concrete suggestion, which makes its claims falsifiable.
- **The report goes to disk, not chat.** Long reports in chat scroll away. Files are diffable, shareable, and let the human jump to specific findings.

See [`../../spec/PACK_FORMAT.md`](../../spec/PACK_FORMAT.md) for the full format spec.

## Limitations

- Cannot run code, so it cannot verify whether suggested fixes actually compile or pass tests.
- Performance findings are heuristic — no profiling.
- Security review is best-effort, not a substitute for a dedicated SAST tool or a security professional reviewing high-risk code.
- For very large diffs (>2000 lines), expect the agent to summarize rather than line-by-line audit. Split such changes into smaller reviews.

## Version

`0.1.0` — initial reference release. Tested on Claude Sonnet 4.5.

## License

Apache-2.0.

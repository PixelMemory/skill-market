# Review Bar — what gets accepted on Skill Market

This document is the **public, honest quality bar**. We accept packs that meet it. We reject ones that don't. The rejections stay on the PR so the bar improves and is visible to future contributors.

If a pack is on Skill Market, it's been checked against this.

---

## 1. The pack delivers a role, not a capability

A skill pack is a **job-to-be-done**, not a function.

- ✓ "Reviews a code diff and reports issues" (job)
- ✗ "Summarizes text" (capability — that's what the model already does)
- ✓ "Processes a meeting transcript into a polished Notion page with action items" (job)
- ✗ "Talks to Notion" (capability)

If your pack's value collapses into "you can ask the model this question," it's a capability, not a role. Reframe or rethink.

## 2. The prompt is specific and actionable

We reject prompts that read like "you are a helpful assistant who…"

Good prompts:
- Name a process explicitly with numbered steps.
- Specify what tools to call, with what arguments.
- Include the exact output format (or template).
- Say what the agent should **not** do (boundaries are as important as instructions).

If the prompt would work just as well for any agent in the same domain, it's not specific enough.

## 3. Honest `tested: true`

The `tested` boolean on each platform in `compatibility.platforms` is load-bearing. If you set it to `true`, you have personally run the pack end-to-end on that platform and seen reasonable output.

We reject packs where the manifest says `tested: true` but the prompt clearly hasn't been exercised (e.g., references tool names that don't exist on that platform, or the example output is fabricated).

If you've authored an installable platform variant but haven't tested it
end-to-end, set `tested: false` and `status: "supported"` so the UI labels it
as supported but untested. If the variant is not yet installable, set
`tested: false` and `status: "planned"`.

## 4. Real examples

`examples/input.md` and `examples/output.md` should be:

- **Actual outputs** the pack produced, lightly redacted if needed — not invented.
- **Representative** — not the easiest possible case.
- **Concrete** — file paths, specific findings, real numbers.

We reject examples that look like marketing fiction.

## 5. Tools and MCP servers declared honestly

If the pack needs `web_search`, declare it. If it needs an MCP server, declare it (with `package` so the user can install it).

We reject packs that quietly assume tools the user doesn't have, then fail mid-run.

If a pack works *better* with an optional MCP server but doesn't require it, say so in the `reason` field and document the fallback path in the README.

## 6. Reversibility and respect for the user's project

The installer copies files into the user's project. Those files are then *theirs*. The pack must:

- Not auto-execute destructive actions (no `git push --force`, no `rm -rf`, no auto-merge).
- Not modify files outside the documented `destination` directory.
- Pause and confirm before any state-changing external action (publishing to Notion, sending an email, etc.).

We reject packs that overstep.

## 7. Scope discipline

A pack should do one job well. If your pack would benefit from being two packs, it should be two packs.

Symptoms of bloated scope:
- More than ~5 agents
- A "manager" that does most of the work itself
- Inputs spanning multiple unrelated domains ("research topic OR meeting transcript")

Tighten or split.

## 8. README that respects the reader's time

The README is the listing. Cover:

- One-paragraph summary
- What you give it / what you get back
- Install command
- Compatibility table
- "Trying it out" — the literal first sentence to send the agent
- Edge cases / what the pack isn't

Avoid:
- Marketing language ("revolutionary AI-powered…")
- Long preamble before getting to "how do I run it"
- Promises the prompt doesn't deliver on

## 9. Quality bar for the agent prompt itself

Read your own prompt out loud. If any of these are true, iterate:

- It includes the phrase "You are a [adjective] AI assistant" and that's the most specific instruction.
- The output format isn't pinned (you'd accept many wildly different responses as "correct").
- It doesn't mention any actual tool by name.
- It would still make sense if you swapped this domain for any other.

A good agent prompt for a single role is usually 100–400 lines and reads like a job description plus a runbook.

## 10. Authorship and authenticity

Set your real `author.handle`. We reject packs submitted under anonymous or sock-puppet handles. Reasoning: when something goes wrong (and it will), users need someone to credibly fix it.

You can ship under a pseudonym you consistently use, as long as it's findable somewhere on the public internet.

---

## What we don't enforce yet

These will move into the bar in future versions but aren't blockers today:

- **Evals.** A pack should ship an `evals/` directory with test cases. Coming in Phase 4.
- **Signed packs.** Author signatures for supply-chain integrity. Coming in Phase 4.
- **Internationalization.** Currently English-only is fine.

---

## Appealing a rejection

If you think a review was wrong, comment on the PR with the specific point of disagreement. The reviewer will respond publicly. Persistent disagreements escalate to a second reviewer.

We try hard not to gatekeep on taste — only on the items above.

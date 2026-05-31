# Skill Market — Phase 1 Test Plan

> **What this is**: empirical tests for the 3 reference packs. Phase 1 says the manifests and prompts are good *on paper*; this plan checks they're good *in practice*.
> **Read when**: before Phase 1 close. After running each test, fill in the "result" column at the bottom.
> **Estimated time**: 30–60 min per pack (mostly waiting on the agents).

---

## Setup (do once)

1. Pick a scratch project directory you don't mind getting noisy:
   ```bash
   mkdir -p ~/skill-market-test && cd ~/skill-market-test
   git init -q
   ```
2. Have Claude Code installed and authenticated.
3. Pre-install all 3 packs (using the local CLI since npm publish hasn't happened yet):
   ```bash
   export PATH="/Users/felixhao/.nvm/versions/node/v19.6.0/bin:$PATH"
   cd /Users/felixhao/code/Skill_market/cli
   for pack in code-review-assistant meeting-notes-processor ml-research-assistant; do
     node bin/skill-market.js install ../packs/$pack ~/skill-market-test --local --force --no-telemetry
   done
   ```
4. Open `~/skill-market-test` in Claude Code (`cd ~/skill-market-test && claude`).

---

## Test 1 — `code-review-assistant`

**Pre-req**: a real git diff to review. Either a small change in this scratch project or use a public PR.

### Steps

1. Create a small intentionally-flawed change:
   ```bash
   cat > ~/skill-market-test/src/auth.js << 'EOF'
   function login(username, password) {
     const user = db.query(`SELECT * FROM users WHERE name='${username}' AND password='${password}'`);
     if (user) return { ok: true };
     return { ok: false };
   }
   EOF
   cd ~/skill-market-test && git add -A && git commit -m "add login"
   ```
2. In Claude Code, ask: `Use the code-reviewer subagent on HEAD~1..HEAD.`
3. Expected output: agent identifies SQL injection (blocker), missing input validation (major), and produces a markdown report at `./reviews/<timestamp>-*.md`.

### What good looks like

- [ ] Agent runs without errors
- [ ] Finds the SQL injection issue
- [ ] Severity rating is reasonable
- [ ] Report file is created at the documented path
- [ ] Total runtime under 2 min

### What to do if it fails

Read the agent's output for which step broke. Most likely failure modes:
- Agent can't access git → `tools` in frontmatter doesn't include `Bash` / `shell`. Fix in `packs/code-review-assistant/agents/code-reviewer.md`.
- Agent rambles, no structured output → prompt isn't structured enough. Tighten.
- Agent doesn't write the file → `write_file` tool not available. Verify the host platform's tool name.

---

## Test 2 — `meeting-notes-processor`

**Pre-req**: a Notion workspace and an MCP-configured Claude Code project. This is the most likely to be broken — exercise carefully.

### Steps

1. Install the Notion MCP server in `~/skill-market-test/.mcp.json`:
   ```bash
   claude mcp add notion --transport stdio --command npx --args @notionhq/notion-mcp-server
   ```
2. Authenticate to Notion (follow the prompt).
3. Create a target Notion page; copy its page ID.
4. Drop a small transcript at `~/skill-market-test/transcripts/test.md`:
   ```markdown
   # Test meeting — 2026-05-27

   Sarah: I think we should ship the Vercel deploy this week.
   Marcus: Agreed, I'll handle DNS by Friday.
   Sarah: Priya, can you draft the launch tweet by Wednesday?
   Priya: Yes.
   Sarah: Open question — do we put a paywall on Pro yet?
   ```
5. In Claude Code: `Use the notes-coordinator subagent to process transcripts/test.md into Notion page <page-id>.`

### What good looks like

- [ ] Manager confirms params, dispatches workers in parallel
- [ ] Summary captures the deploy + DNS + tweet decisions
- [ ] Action items: 2 (Marcus → DNS Friday, Priya → tweet Wed)
- [ ] Open question recorded (paywall)
- [ ] A new Notion page appears under the parent with formatted content
- [ ] Local backup at `~/skill-market-test/meeting-notes/2026-05-27-*.md`
- [ ] No Slack post (no channel specified)

### What to do if it fails

- Notion MCP not found → manager should produce a local backup and warn. Verify it does.
- Notion auth failed → out of scope for the pack; user's MCP setup is wrong.
- Action items missed → `action-extractor.md` prompt needs tightening on date inference.

---

## Test 3 — `ml-research-assistant`

**Pre-req**: web search + web fetch tools enabled in Claude Code.

### Steps

1. In Claude Code: `Use the synthesis-manager subagent to do a literature review on "Constitutional AI methods for LLM alignment", limit to 5 papers, last 2 years.`
2. At checkpoint 1 (paper list), confirm 3 of the 5 papers.
3. Wait while paper-analyst processes each. ~30s per paper.
4. At checkpoint 2 (synthesis), confirm the outline.

### What good looks like

- [ ] Manager asks scope-clarifying questions in one round
- [ ] Paper-finder returns ≥ 5 real, recent, relevant papers (titles + arXiv URLs)
- [ ] Manager pauses at checkpoint 1 as documented
- [ ] Per-paper summaries are structured (method, results, limitations sections present)
- [ ] Manager pauses at checkpoint 2
- [ ] Final outputs: `./research-output/paper-list.md`, `./research-output/summaries/*.md`, `./research-output/related-work-draft.md`, `./research-output/references.bib`
- [ ] BibTeX file is syntactically valid (`bibtex --version` is enough, real validator overkill)

### What to do if it fails

- Paper-finder returns junk → web search query construction is weak. Fix the prompt's search strategy section.
- Per-paper summaries are unstructured → tighten paper-analyst's output template.
- BibTeX is malformed → the prompt's BibTeX schema isn't strict enough; provide a verbatim template in the prompt.

---

## Results matrix

Fill in after running each test. Move to Phase 2 only when all three are green (or you've explicitly accepted the gaps).

| Pack | Tested? | Pass/Fail | Notes |
|---|---|---|---|
| code-review-assistant | ☐ | | |
| meeting-notes-processor | ☐ | | |
| ml-research-assistant | ☐ | | |

If any fail: file an issue against the pack's `agents/*.md`, fix the prompt, re-test. Don't open Phase 2 outreach with broken packs — first impressions matter more than supply quantity.

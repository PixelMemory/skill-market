# Cold Email Research Team

A three-agent team for founders and sellers writing personalized cold outreach. **Not** a template generator — you get back a researched, sender-specific email you can send in one edit.

The pitch: cold outreach is hard not because email is hard, but because *good* cold email requires you to *care about the prospect specifically*, and caring takes time. This pack does the caring at machine speed.

## How it works

| Agent | Role | Does |
|---|---|---|
| **outreach-orchestrator** | manager | Talks to you, confirms what you want, coordinates the workers |
| **prospect-researcher** | worker | Web-searches the prospect: recent news, hires, launches, content. Builds a dossier with 3 candidate angles |
| **email-drafter** | worker | Drafts the email using your voice + the chosen angle. 5 sentences max |

## What you give it

| Input | Required | What it is |
|---|---|---|
| `prospect` | yes | Name + role + company, a LinkedIn URL, or just a company name |
| `goal` | no | What the email asks for: `call`, `intro`, `response`, `demo`, `feedback` (default `call`) |
| `tone` | no | `direct` (founder-to-founder), `warm`, `formal` (default `direct`) |

**Strongly recommended** before first use: drop a one-paragraph "sender profile" at `.skill-market/sender-profile.md` describing your voice, your value prop, and what you're building. The writer reads it before drafting. Without it, the email will be generic.

## What you get back

- **`outreach/<date>-<prospect-slug>.md`** — the email draft (5 sentences) plus an optional follow-up paragraph for 4 days later
- **`outreach/<date>-<prospect-slug>-research.md`** — the full researcher dossier with citations, so you can verify (and reuse for future touches on the same prospect)
- The dossier and email pasted inline so you can copy without opening files

## Compatibility

| Platform | Status | Notes |
|---|---|---|
| Claude Code | ✓ Supported | Needs web search + web fetch |
| GPT | Supported (untested) | Manual-paste Custom GPT variant. Uses one conversation for research, angle selection, and drafting. |

## Installing

```bash
npx skillmarket install cold-email-research-team <your-project>
npx skillmarket install cold-email-research-team <your-project> --platform gpt
```

or the shell installer:

```bash
./install/install-pack.sh packs/cold-email-research-team /path/to/your/project
```

The GPT install exports a paste-ready instructions file under
`skill-market-exports/cold-email-research-team/`.

## Trying it out

After installing, set up your sender profile (one-time):

```bash
mkdir -p .skill-market
cat > .skill-market/sender-profile.md <<'EOF'
I'm <name>, building <product> for <audience>. We solve <problem> for <ICP>.
Recent traction: <one specific number>. We're talking to <prospect type> about
<specific use case>. My voice: <direct/warm/...>. I avoid <jargon to avoid>.
EOF
```

Then in Claude Code:

> Use the outreach-orchestrator subagent. Prospect: Maria Wong, Head of Engineering at Acme Corp.

## What it isn't

- **Not a mass-mailer.** It produces *one* email per run. Personalized cold outreach at scale is an inherently expensive thing — the pack reflects that. If you want a thousand templated emails, this is the wrong tool.
- **Not a substitute for context.** If you've actually met the prospect, talked to them, or know things about them the public web doesn't, you'll write a better email yourself. Use this for genuine cold (or warm-cold) outreach.
- **Not opinionated about sending.** The pack writes; you send. No SMTP, no CRM logging.

## Honest limits

- The researcher is only as good as the public web. People with thin online presence produce thin dossiers — the agent will say so rather than invent.
- The pack will refuse to fabricate. If it can't find 3 distinct angles, it'll surface fewer and explain why.
- The draft is a draft. Read it. Sometimes the "hook" is technically accurate but socially awkward. Trust your judgment.

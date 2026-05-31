# Example input

The user has installed the pack and has a one-paragraph sender profile at `.skill-market/sender-profile.md`:

```
I'm Felix, building Skill Market — a marketplace for installable agent skill
packs. We're shipping pre-built teams of agents that do a specific job
(research assistant, code reviewer, meeting-notes processor). Recent traction:
5 reference packs across 3 audiences. I'm talking to founders building
agent-native tools about whether their teams could ship faster by composing
packs rather than tuning prompts from scratch. My voice: direct,
founder-to-founder, terse. I avoid generic SaaS jargon.
```

In Claude Code:

> Use the outreach-orchestrator subagent. Prospect: Maria Wong, Head of Engineering at Acme Corp. Goal: 20-min call. Tone: direct.

The orchestrator dispatches the researcher. The researcher runs ~6 web searches, fetches 4 sources, and produces a dossier with 3 candidate angles:

1. **High**: Maria posted a thread last week about Acme's internal "agent gateway" project — 3 internal tools coordinating via shared state — and asked for vendor recommendations.
2. **Medium**: Acme just raised a Series B specifically citing AI tooling as a growth pillar.
3. **Low**: developer-tools companies are generally hiring AI engineers right now.

The orchestrator presents the dossier and asks the user which angle. The user picks #1 — it's the most specific and recently public.

The orchestrator dispatches the email-drafter with angle #1, the sender profile, goal=call, tone=direct.

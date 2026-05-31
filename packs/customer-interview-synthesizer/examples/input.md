# Example input

A PM has just finished a discovery round about churn from a fictional SaaS product called "FlowPM." 5 transcripts at `./interviews/`, Otter-style with speaker labels.

In Claude Code:

> Use the synthesis-coordinator subagent. Transcripts: ./interviews/. Research question: why are users churning from FlowPM between months 2 and 3?

The coordinator runs Glob, finds 5 `.md` files, confirms with the user, then dispatches 5 `interview-analyst` tasks in parallel. Each analyst reads one transcript and writes a structured note to `./synthesis/notes/<basename>.md`.

After all 5 return, the coordinator reads every note, clusters findings, and presents the proposed theme outline:

```
Proposed themes (6, ranked by signal):

1. Onboarding/admin-permission friction stalls trial momentum
   — 1/5 explicit (Acme as primary driver) + 3/5 implicit ("fine for me because I came pre-prepared")
2. Project switcher unusable past ~6 projects — 5/5 universal
3. Missing or partial integrations (Notion bidirectional, CRM/HubSpot) — 2/5 as primary churn driver, very strong intensity
4. Non-configurable data retention as a hard compliance blocker — 1/5 but absolute
5. Trial cadence has no nudges; momentum lost after first idle week — 1/5 (solo segment)
6. Marketing overpromises on integrations — 1/5 but very strong (trust issue)

Outliers candidates:
- Action-item extractor fabricates dates — beta-co
- CLI is under-marketed — gamma-llc
- Mobile app unusable — epsilon-studios
```

The PM confirms the outline. The coordinator dispatches the `synthesis-writer` with the confirmed outline, the path to the notes, and `max_themes=6`.

See [`output.md`](output.md) for the actual report the writer produced.

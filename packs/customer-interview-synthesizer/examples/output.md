# Example output

**This is a real run** — 5 synthetic interview transcripts about churn from a fictional product called "FlowPM" were processed by the analyst (one note per interview) and the synthesis writer composed the cross-interview report. The writer's report (excerpted; the full file is ~1,950 words):

```markdown
# Interview Synthesis: Why are users churning from FlowPM between months 2 and 3?

**Interviews**: 5
**Date range**: 2026-04-15 to 2026-05-02
**Synthesized**: 2026-05-27

## Headline

Churn between months 2 and 3 is not a pricing problem — every interviewee
explicitly ruled out price. It is a *trust-and-friction* problem: a universally
broken project switcher is the daily irritant, while the actual decision to leave
is triggered by specific, high-intensity blockers (missing/partial integrations,
non-configurable retention, overpromised marketing) that surface right around the
month-2 seat-billing or compliance-review moment.

## Themes

### 1. The project switcher is unusable past roughly six projects, and every power user hits the wall

**Signal**: mentioned in 5/5 · intensity moderate (universal but rarely the *sole* churn reason)

Every interview mentioned the project dropdown unprompted. The threshold where it
breaks is consistent (~6 projects), and users with 8–14 active projects describe
daily-friction workarounds.

**Quotes**:
- "I have 14 active projects right now and FlowPM's dropdown is designed for like 3." — Maria Wong, Acme
- "I have maybe 8 active projects and the dropdown stops being usable around 6." — Diego Ramirez, Beta Co
- "Project dropdown. Same as everyone — I have 12 open." — Jordan Lee, Epsilon Studios

**Counter-evidence**:
- "The dropdown thing some of my colleagues complain about, sure, but we worked around it." — Marcus Cole, Delta Inc

### 2. Onboarding friction stalls trial momentum when admins do not know the right permission upfront

**Signal**: 1/5 explicit + 3/5 implicit ("fine for me because I came prepared") · intensity strong where it hits

The pain is asymmetric: invisible to teams whose IT admin already knows the drill;
a primary churn driver when it hits.

**Quotes**:
- "Your docs didn't mention you need the org-level GitHub admin permission… we filed a support ticket, waited two business days. By that point half the team had moved on." — Maria Wong, Acme
- "The onboarding wasn't bad for us. We had our IT permission set up because we'd been through that with three other tools." — Diego Ramirez, Beta Co

[... themes 3–6 follow the same structure ...]

## Opportunities

1. Fix the project switcher for 6+ projects (Theme 1).
2. Ship bidirectional Notion sync + decide whether to build or de-market CRM (Themes 3, 6).
3. Pre-onboarding admin checklist with required permissions, sent before signup (Theme 2).
4. Configurable data retention toggle (Theme 4).
5. Day-3 nurture email with "next thing to try" for trial users (Theme 5).

## Outliers (high-intensity single mentions)

- **Action-item extractor fabricates due dates.** Beta Co stopped feeding it transcripts after month one.
- **The CLI almost retained a churning user, and is under-marketed.** Priya Patel: "That was the thing that almost made me stay."
- **Mobile app is unusable.** Epsilon worked around by staying on desktop.

## What we did NOT hear

- **Pricing as a churn driver.** All 5 explicitly ruled it out — including the one whose churn was *triggered* by the month-2 seat bill. The trigger was reconsidered value-for-friction, not sticker shock.
- **Core product quality complaints.** Multiple interviewees volunteered that "the rest of the product was fine."
- **Specific competitor names.** Beta migrated to "a different tool" but didn't name it.
- **Security or SSO friction** (beyond Delta's retention case). Nobody surfaced SAML, audit logging, or role permissions.

## How to use this report

5-interview snapshot drawn from teams that already churned, so it skews toward
narratives that justify a leave decision. The universally-mentioned project
switcher and the two integration-driven churns are the highest-confidence findings;
single-interview themes are directionally strong but should be validated before
large investments.
```

What the agents did well in this run:

- **Found a non-obvious headline.** Pricing is the obvious churn-narrative; the writer correctly identified that *every* interviewee explicitly ruled it out and reframed the problem.
- **Distinguished implicit from explicit signal.** Theme 2's "1/5 explicit + 3/5 implicit" framing surfaces a structural finding that a raw mention-count would have missed.
- **"What we did NOT hear"** was substantive — pricing not being the issue is itself the most important negative-space finding.
- **Quote diversity.** Each theme's quotes come from different interviewees. No leaning on one talkative person.
- **Restraint on opportunities.** 5 opportunities ranked by signal × impact, not a wishlist.

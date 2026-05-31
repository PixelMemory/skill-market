# Example output

Two files saved to `./outreach/`:

**`./outreach/2026-05-27-maria-wong.md`**

```markdown
**Subject**: re: your agent-gateway thread

Saw your thread last week looking for vendor recommendations on Acme's
internal agent gateway — the part about "we spent 3 weeks just on shared
state between three internal tools" was uncomfortably familiar.

I'm building Skill Market: pre-built teams of agents (manager + workers)
packaged so they drop into a project as a single install rather than 3
weeks of prompt + plumbing.

We have 5 reference packs shipping — including one that's basically the
shape of what you described, just in a different domain — and I'd like
to compare notes with someone who's solving it for real.

20 min next week?

— Felix

---

**Optional follow-up** (4 days later if no reply):

Saw Acme's Series B announcement Tuesday — congrats. Still curious whether
the agent-gateway work has converged or if there's anything to compare
notes on; happy to send what I have either way, no call required.
```

**`./outreach/2026-05-27-maria-wong-research.md`**

```markdown
## Prospect: Maria Wong at Acme Corp

### Company snapshot
- **What they do**: Developer-platform tooling — IDE plugins and a CLI
  surrounding their core agent runtime
- **Stage / size**: Series B (May 2026), ~180 employees
- **Industry / category**: AI dev tools
- **Notable customers or claims**: 4 of the top 10 YC W26 companies are
  on the platform per their public pricing page

### Recent moves (last 6 months)
- Series B announcement, May 19 2026, $48M led by Foundation · https://acme.example.com/press/series-b
- Launched "Workflows" feature (multi-step agent chains), April · https://acme.example.com/blog/workflows
- Maria's hire announced October 2025 from a prior role at a YC dev-tools
  company · https://acme.example.com/blog/welcome-maria

### About the person
- **Role**: Head of Engineering, joined Oct 2025
- **Background**: Previously led platform at a dev-tools startup; before
  that, infra at a large search company
- **Recent content / signals**: Public LinkedIn post May 20 2026 describing
  Acme's internal "agent gateway" project and asking for vendor recommendations
  · https://linkedin.com/in/...

### Likely pain points
- Coordinating multiple internal agents with shared state — explicitly
  called out in the May 20 post (inferred from: the post itself)
- Team scaling post Series B — hiring announcement listed 12 open eng
  roles (inferred from: the careers page)

### Candidate angles (ranked)

#### 1. The May 20 agent-gateway post · specificity: high
- **Hook**: she specifically said "we spent 3 weeks just on shared state"
- **Bridge**: this pack ships pre-coordinated teams of agents that don't
  require that plumbing
- **Source**: linkedin.com/in/... (her post)

#### 2. The Series B + AI-tooling pillar · specificity: medium
- **Hook**: just-announced $48M Series B explicitly calls AI tooling a
  growth pillar
- **Bridge**: composing pre-built agent teams is one shape of that
- **Source**: acme.example.com/press/series-b

#### 3. The "Workflows" April launch · specificity: medium-low
- **Hook**: April launch of multi-step agent chains
- **Bridge**: a marketplace of installable workflows is a natural extension
- **Source**: acme.example.com/blog/workflows
```

The orchestrator's final chat message:

> Saved `./outreach/2026-05-27-maria-wong.md` (email + follow-up) and
> `./outreach/2026-05-27-maria-wong-research.md` (full dossier with citations).
> Angle used: her May 20 agent-gateway post (high specificity). Read both
> before sending.

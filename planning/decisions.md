# Skill Market — Decisions Log

> **What this is**: append-only architecture/strategy decision records (ADRs).
> **Revise when**: never edit prior entries. To overturn a decision, write a new ADR that *supersedes* the old one (link both ways).
> **Companion docs**: [strategy.md](strategy.md), [roadmap.md](roadmap.md).

---

## Template (copy when adding a new entry)

```
## ADR-NNN — <title>

- **Date**: YYYY-MM-DD
- **Status**: proposed | accepted | superseded by ADR-XXX
- **Owner**: <name>

### Context
What forced the decision. The constraints, the alternatives considered, the deadline if any.

### Decision
What was decided, in one or two sentences.

### Consequences
What this implies — for engineering, for product, for revisits later. Honest about downsides.
```

---

## ADR-001 — Marketplace identity: curated registry opening to community submissions

- **Date**: 2026-05-27
- **Status**: accepted
- **Owner**: Felix

### Context
Three credible identities for the project: an open registry like npm (A), a curated marketplace like an App Store (B), or an enterprise distributor (C). User stated intent to "let developers join freely," but pure (A) collapses on quality and has no business model. Pure (B) limits creator velocity.

### Decision
Adopt a **hybrid**: anyone may submit a pack via PR; submissions are gated by automated CI (validation + smoke test) and a lightweight human review against a public quality bar. Listing requires both passes. The path to enterprise (C) opens later through Phase 5–6.

### Consequences
- Slower supply growth than pure open submission; reviewer time becomes a bottleneck Phase 3 must address.
- Brand becomes a real asset over time ("if it's on Skill Market, it's vetted").
- Requires building a public review bar and rejection-reason corpus — not just code, also editorial work.
- Forecloses competing as a pure free-for-all dev tool; opens the door to enterprise.

---

## ADR-002 — First-wedge audience: solo developers and indie OSS maintainers

- **Date**: 2026-05-27
- **Status**: accepted
- **Owner**: Felix

### Context
The format generalizes across audiences (researchers, devs, office workers), but spreading across all of them dilutes the early signal. Need one wedge for the first 100 users.

### Decision
Solo developers and indie OSS maintainers. The `code-review-assistant` pack is the closest to "obviously useful" for them, they self-install via CLI, and they're reachable in low-cost communities (HN, r/programming, indiehackers, dev-tool Discords).

### Consequences
- Phase 2 supply expansion focuses on dev-flavored packs (5 new packs targeted at this audience).
- Marketing/distribution channels are dev-community-flavored. Office and research audiences are not the primary acquisition focus until Phase 4+.
- If the dev audience doesn't bite, the kill criteria in [roadmap.md](roadmap.md) Phase 2 triggers a deeper rethink rather than a lateral pivot to a different audience.

---

## ADR-003 — Time budget assumption: ~10h/week, part-time founder mode

- **Date**: 2026-05-27
- **Status**: accepted (provisional — please confirm or override)
- **Owner**: Felix

### Context
Roadmap phase durations depend heavily on weekly hours. User did not specify; the assistant picked an assumption to make the roadmap concrete.

### Decision
Assume ~10h/week. Roadmap phase durations are estimated on that basis. Full-time roughly halves all durations.

### Consequences
- Phase 1 finishes in ~3 weeks at this pace; Phase 5 not reached until ~6–8 months.
- If actual cadence is much higher or lower, file a new ADR and update [roadmap.md](roadmap.md) revision log.

---

## ADR-004 — Planning artifacts location: `planning/` directory, not root

- **Date**: 2026-05-27
- **Status**: accepted
- **Owner**: Felix

### Context
Plan documents could live at the repo root (`PLAN.md`) or in a dedicated directory. The user asked for "plan files" (plural) for "future reference and revision and replanning."

### Decision
Put planning artifacts under `planning/`: `strategy.md` (stable), `roadmap.md` (living), `decisions.md` (append-only ADRs). Keep the repo root clean.

### Consequences
- Anyone reading the repo for the first time finds code first, plans on demand.
- Plan files can grow without polluting the repo root.
- New planning artifacts (e.g., `competitor-watch.md`, `experiments.md`) can join the directory later without restructuring.

---

## ADR-005 — Phase 5 monetization: subscription-first, paid packs later

- **Date**: 2026-05-27
- **Status**: proposed
- **Owner**: Felix

### Context
Two viable revenue models in Phase 5: paid creator packs with marketplace take, or a "Pro" subscription. They are not mutually exclusive but they're not the same first build.

### Decision (proposed)
Start with the subscription. "Skill Market Pro" — private packs, team management, cloud eval running, white-label installer. $20–$50/mo/user. Paid creator packs come second once the subscription proves the price elasticity.

### Consequences
- No creator-payment system needed on day one of monetization.
- The same customer (Pro subscriber) becomes the natural enterprise lead later.
- Risk: building only the subscription means the project doesn't help creators monetize for longer; this may slow Phase 6 creator-economy moat-building.

To formally accept, confirm or override before starting Phase 5 work.

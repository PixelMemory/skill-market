# Skill Market — Strategy

> **What this is**: the durable "why" and "who for" behind the project.
> **Revise when**: strategic context changes — new competitor, audience signal, identity pivot. Not week-to-week.
> **Companion docs**: [roadmap.md](roadmap.md) for phased execution, [decisions.md](decisions.md) for ADRs.
> **Last reviewed**: 2026-05-27

---

## The thesis in one sentence

Skill Market is the marketplace for **agent skill packs** — installable teams of agents that fulfill a *role* (research assistant, code reviewer, meeting notes processor), not a *capability* (summarize, translate, search).

## Why "role, not capability"

Capability-level catalogs already exist: Anthropic's skill registry, OpenAI plugins, the dozens of "awesome-prompts" repos. They optimize for "what can the model do."

A role-level pack answers a different question — "what job do I want done." For a non-technical user, that's the question they actually have. For a developer, it's the difference between assembling agents and dropping in a working team. The pack is the right unit of installation because it's the right unit of *commitment* — you commit to the role, not to individual prompts.

This is the moat at the format layer: the spec encodes coordination (manager + workers, checkpoints, inputs/outputs as a contract) that capability-level catalogs structurally cannot.

---

## Identity

**Curated registry that opens to community submissions through a quality gate.**

- *Not* the "npm of packs" — too open. Quality collapses, no business model, and a built-in registry from Anthropic or OpenAI would eat it.
- *Not* the "App Store of packs" — too closed. Kills the "developers join freely" goal and caps creator velocity.

The model is **crates.io + lightweight App Store review**:

- Anyone can submit a pack via PR.
- CI runs automated validation + smoke tests on a clean install.
- A human reviewer rubber-stamps quality before listing.
- Reject reasons are public. The bar becomes brand.

---

## Audience: solo developers as the first wedge

For the first 100 users, the wedge is **solo developers and indie OSS maintainers**.

Why this audience first:
- The `code-review-assistant` pack is the closest to obviously-useful and the audience can self-install.
- Solo devs are reachable on Hacker News, X, Reddit, and small Discord communities — no paid acquisition needed.
- They tolerate CLI-grade UX, so install friction isn't fatal.
- They generate quality feedback fast: "this pack saved me 2 hours" is a strong signal, "this didn't work on my codebase" is actionable.

Other audiences (ML researchers, engineering managers, executive assistants) come in later phases once the format is validated.

---

## The moat plan

Three moats, layered:

1. **Cross-platform credibility.** Anthropic will never make a Claude pack run well on GPT. We will. Multi-platform variants are baked into the spec — exercise this aggressively starting Phase 4.
2. **Curation and trust.** Signed packs, public eval results, visible review queue. "If it's on Skill Market, it's been checked."
3. **Creator economy.** Royalties on paid packs, featured-creator program, exclusive content. Once creators have audiences and earnings here, they don't leave for a flat platform-built registry.

---

## What kills this

| Risk | Phase it bites | Mitigation |
|---|---|---|
| Anthropic ships `claude install pack` natively | 4–6 | Cross-platform + curation differentiation, established creator base |
| Submission quality collapses | 3 | Hard quality gate, public rejection criteria, eval framework |
| Cold-start: users don't know what role they want | 2 | Job-to-be-done quiz on `/`, niche-by-niche outreach |
| Multi-platform tax: creators won't write variants | 4 | Anthropic-native is the default; variants are an opt-in with a "platform-verified" badge |
| Install UX too technical for office/research audiences | 5 | One-click hosted installer for paid customers |

---

## Success criteria

The strategy is working if, by end of Phase 4:
- ≥ 50 packs listed, ≥ 30 by external creators
- ≥ 1,000 successful installs / month
- ≥ 2 packs with > 100 installs each
- ≥ 5 creators with > 10 installs of their own packs
- ≥ 1 pack working cleanly on both Claude Code and GPT

If these aren't directionally true at end of Phase 4, the format isn't the moat and the product needs a real pivot — see [decisions.md](decisions.md) for the kill-criteria entry.

# Wedge launch — go-to-market playbook

> **What this is**: the ready-to-fire assets for the first public launch to the wedge
> audience (solo devs / indie OSS maintainers), led by `code-review-assistant`.
> **Status**: drafted 2026-05-29, **not yet fired** — gated on deploy + npm publish
> (see Pre-flight). The demo is real and reproducible: [`demo/code-review/`](demo/code-review/).
> **Companion**: [strategy.md](strategy.md) (why solo devs first), [launch-readiness.md](launch-readiness.md).

---

## The one thing this is trying to do

Get the **first ~10 solo developers to install a pack and use it twice.** Not upvotes,
not signups — *second use*. That's the Phase-2 kill-criterion in
[roadmap.md](roadmap.md), and it's now measurable via `skillmarket feedback` (the
`used: once|few|regular` answer) + install telemetry. Everything below optimizes for
qualified installs from people who'll actually run a code review, not vanity traffic.

**Lead pack:** `code-review-assistant` — the closest to obviously-useful for this
audience, self-installable, and demoable in 30 seconds. The marketplace is the product;
the code reviewer is the front door.

---

## Pre-flight (must be true before posting)

- [ ] Web deployed at a real URL (OG cards + quiz live).
- [ ] `npx skillmarket install code-review-assistant` works from a clean machine (published to npm + GitHub repo public).
- [ ] Telemetry endpoint deployed (so install + `feedback` events actually land — otherwise you launch blind).
- [ ] `SECURITY.md` has a real contact.
- [ ] You can babysit the thread for ~4 hours after posting (HN/Reddit reward fast, substantive author replies).

Posting before these are true wastes the one-time "Show HN" novelty. Don't.

---

## Asset 1 — Show HN post

**Title** (pick one; keep it concrete, no hype):
- `Show HN: Skill Market – install a code reviewer (and 15 other agent roles) in one command`
- `Show HN: Skill Market – "teams of agents" you install for one specific job`

**Body:**

> I kept re-explaining the same job to a general-purpose AI agent every session — "you're a code reviewer, here's how I want it, check correctness and security, don't nitpick style." So I started packaging roles as installable **skill packs**: a manifest + the agent prompts + (for team packs) a manager that coordinates sub-agents.
>
> `npx skillmarket install code-review-assistant` drops the agent into your project's `.claude/agents/`. Then you say "review HEAD~1..HEAD" and it produces a severity-ranked review with concrete fixes.
>
> Here's a **real, unedited run** on a 54-line PR I wrote with a few planted-but-realistic bugs (the repo's baseline already used parameterized, owner-scoped queries):
>
> - caught a **SQL injection** (f-string interpolation that bypassed the existing `query()` helper)
> - caught an **IDOR** — the new export endpoint dropped the owner-check every other query in the codebase enforced. This is the one I think is interesting: it flagged it by noticing the change *deviated from the codebase's own pattern*, not from a generic rule.
> - caught unguarded `[0]` indexing → 500s, and unescaped CSV (with an honest "uncertain, verify by…" note)
>
> [link to the full before/after — `planning/demo/code-review/`; share image: `review-card.png`]
>
> It's 16 packs so far across dev / research / data / writing — a code reviewer, a changelog writer, a literature-review team, a data analyst, etc. The idea is **role, not capability**: you commit to "the job," not to individual prompts.
>
> Honest status: pre-alpha, solo, Apache-2.0. Packs are plain YAML + Markdown you can read before you run — there's no sandbox, so review them like any dependency. Built for Claude Code first; GPT variants exist but are untested. Free; no account to install or to read the catalog.
>
> I'd love for you to run the code reviewer on a real diff and tell me where it's wrong — there's a `skillmarket feedback code-review-assistant` command, or just reply here.

**Why this works:** opens with a relatable pain, leads with a *real* artifact (not a pitch),
names the impressive-but-honest finding, states limits plainly, and asks for the one action
that generates signal (run it + feedback).

---

## Asset 2 — First comment (post immediately, as the author)

> Author here. A few things I want to be upfront about, because "AI agent marketplace" sets off alarm bells (fairly):
>
> - **This isn't magic, it's prompts + structure.** A pack is a manifest, the agent system-prompts, and a coordination workflow. You can read every line before running it. That's a feature — it's forkable and auditable, not a black box.
> - **Why not just use Claude Code subagents directly?** You can! A pack is just a *good, tested* one (plus multi-agent ones with a manager) that you install instead of writing. If it saves you the prompt-engineering, great; if not, `rm` the file.
> - **Why not awesome-prompts?** Those are capability snippets ("summarize this"). A pack is a *role* with a contract — inputs, outputs, sub-agent coordination, and a quality bar I dogfood against before listing.
> - **What I'm actually testing:** whether anyone installs a pack and uses it a *second* time. If that doesn't happen, the whole "role not capability" thesis is wrong and I'd rather find out now. The feedback command literally asks "how many times have you used this."
> - **Telemetry:** opt-in, install-only by default; the feedback command is separate, user-run, and prints exactly what it sends. No paths, no code, no IDs. ([PRIVACY](link))
>
> Tell me where the code reviewer is wrong — that's the most useful thing you can do.

---

## Asset 3 — FAQ prep (have these ready; don't pre-empt, answer when asked)

| Likely objection | Honest answer |
|---|---|
| "Claude Code already has plugins/Skills/subagents." | Yes — packs install *as* subagents. The value is curation + multi-agent coordination + cross-platform intent, not a new runtime. If the platform's native registry gets great, that's a real risk to me; my bet is on the vetting + the team-of-agents format. |
| "It's just prompts in a trenchcoat." | Correct, and they're readable prompts you can fork. The work is in the prompt quality (each is dogfooded; the code reviewer's IDOR catch above is the payoff) and the manager/worker coordination for team packs. |
| "16 packs, 0 users — why care?" | You shouldn't *care* yet — you should try one and tell me if it's useful. I'm not claiming traction; I'm asking for signal. |
| "Does it work on GPT / local models?" | Claude Code is first-class and tested. GPT variants exist as manual-paste instructions but are untested — I won't pretend otherwise. |
| "Lock-in?" | None. Packs are files in your repo under Apache-2.0. Uninstall = delete the files (every install is logged). |
| "Security?" | Packs are executable instructions; review them like any dependency. Private reporting in SECURITY.md. I don't auto-run anything. |
| "Monetization / catch?" | Free and open now. Maybe a paid tier later (private/team packs) — the open catalog stays free. Not VC-backed. |

**Rules for the thread:** reply fast and substantively; concede real flaws (don't get
defensive); never argue with downvotes; **no sockpuppets, no asking friends to upvote**
(HN detects and penalizes it, and it poisons the signal you actually need). If someone
finds a real bug in a pack, fix it live and say so — that's the best possible thread.

---

## Asset 4 — Community variants

- **r/programming / r/Python**: drop the "Show HN" framing; lead with the demo
  ("I had an AI agent review a PR with a planted IDOR — here's what it caught") and link
  the before/after. Reddit wants the artifact first, the project second.
- **indiehackers / r/SideProject**: lead with the build story + the "role not capability"
  thesis + the honest "testing whether anyone uses it twice" angle. This audience engages
  with the journey.
- **Dev-tool Discords (Claude Code / AI-eng communities)**: lowest-key — "made a few
  installable Claude Code subagents, the code reviewer is the one I'd start with," link,
  ask for diffs to test on. No launch theater.

Hand-deliver one at a time; don't blast all channels the same hour. Space them so you can
actually respond, and so each gets a clean read on the retention metric.

---

## What success looks like (and when to stop)

- **Good:** ≥100 installs, ≥20 unique installers who report `used: few|regular`. Thesis alive → open creator submissions (Phase 3).
- **Weak but alive:** installs happen, second-use < 10%. Don't scale supply — do 5 user
  interviews on *what they actually want* before building more (the roadmap kill-criterion).
- **Dead:** ~no installs convert to a second use after real outreach. The format isn't the
  moat; pivot. Log it in [decisions.md](decisions.md).

The launch is a measurement instrument, not a victory lap. Read the feedback events.

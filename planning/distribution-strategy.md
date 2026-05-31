# Skill Market — Distribution & Reach Strategy

> **What this is**: how Skill Market reaches users beyond Claude Code — especially the large population whose only AI access is a **phone chat app** (ChatGPT / Claude / Gemini apps), not Codex/Claude Code/APIs. Captures the reach analysis, the four solution tiers, and the video-pack call.
> **Read when**: deciding where to invest for growth, or weighing "build an app" vs "extend the marketplace."
> **Companion**: [strategy.md](strategy.md) (the why), [roadmap.md](roadmap.md), [launch-readiness.md](launch-readiness.md).
> **Last reviewed**: 2026-05-28

---

## 1. The reach ceiling

Skill Market packs are **host-native agent definitions** built for **tool-enabled runtimes**: they install into `.claude/agents/` and assume shell, filesystem, web, and sub-agents. That's the right design for the power user — and a hard ceiling on the market, because **most people's only AI access is a phone chat app**, which has *no shell, no filesystem, no custom sub-agents*. A tool-using pack has nothing to run against inside a phone chat.

So the question isn't "do phone users want this" — it's "which packs can reach them, and through what bridge."

## 2. The catalog splits cleanly in two

| **Prompt-only / judgment** (portable to phone) | **Tool-using** (needs a runtime to work on a phone) |
|---|---|
| study-flashcard-maker, customer-interview-synthesizer, grant-writer, paper-writer, cold-email-research-team (w/ web), research-ideation-lab, experiment-designer (with pasted/browsed context) | code-review-assistant, pre-commit-checker, changelog-writer, meeting-notes-processor, data-analyst, ml-research-assistant, research-engineer, **finetune-runner**, **video-editor** |

The left column delivers ~all its value from pasted text + reasoning. The right column *is* the tool use — it reads your repo, runs your code, trains your model. The left ports to a phone today; the right needs a hosted runtime (tier 3).

## 3. Four solution tiers (cheapest → biggest)

| Tier | Mechanism | Reaches | Effort | When |
|---|---|---|---|---|
| **1. Assistant variants** | Flatten a prompt-only pack into one tool-free prompt → deploy as a **Custom GPT / Gemini Gem / Claude Project or Skill**; "copy-to-app" button on the site | Phone-app users, prompt-only packs | **Low** | **Now** |
| **2. Claude Skills alignment** | Shape packs so they export as Claude **Skills**, riding Anthropic's cross-surface distribution (incl. apps) | Wherever Skills run | Medium | Watch / partner |
| **3. Hosted runtime** | A PWA/app + cloud sandbox that **executes any pack server-side** (API + tools) with a chat UI | Phone users, **all** packs incl. tool-using | **High** | Gate on demand + monetization |
| **4. Mobile MCP / connectors** | Packs-as-MCP-servers that phone apps connect to as connectors | Phone users, as the ecosystem matures | Medium, external-dependent | Forward-looking |

### Tier 1 — current state
The catalog now has a clear split:

- **13/16 packs ship a Custom GPT manual-paste path** (`--platform gpt`). The three excluded packs are runtime-heavy by definition: `research-engineer`, `finetune-runner`, and `video-editor`.
- **6 prompt-only packs ship app-agnostic phone prompts** (`platforms/assistant/instructions.md`): `study-flashcard-maker`, `grant-writer`, `customer-interview-synthesizer`, `paper-writer`, `cold-email-research-team`, and `research-ideation-lab`.
- The web listing shows a **"Use it on your phone"** copy-prompt affordance for packs with app-agnostic assistant variants.

The remaining tier-1 work is product judgment, not mechanics: decide whether tool-assisted packs like `data-analyst` and `experiment-designer` should also get app-agnostic "lite" prompts, or whether they should stay Custom-GPT-only because their quality depends on code execution / browsing.

### Tier 3 — the real "much bigger market," but it's a different company
A hosted runtime turns Skill Market from a **format + catalog** (cheap, durable, defensible-by-curation) into a **platform** (inference + sandbox cost per use → needs subscription/usage pricing, abuse handling, and ops). It's the only thing that makes the tool-using packs work on a phone. Powerful, but it's a funded product bet — don't build it on spec.

## 4. The connective insight (video ↔ phone)

The two ideas point opposite ways. A **video-editing pack is the *least* phone-portable thing** we could build — it needs ffmpeg/whisper/GPU/assets, i.e. exactly tier 3. So:
- If the goal is **phone reach**, the wedge is the **prompt-only packs** via tier 1 — not video.
- A **video pack** is worth building for the *Claude Code* audience (see [video-editor-pack-spec.md](video-editor-pack-spec.md)), but it won't reach phone users until a hosted runtime exists.
- "Straight to a video **app**" is a separate, company-scale bet against funded incumbents (Descript, Runway, CapCut, InVideo). Pack-first validates demand cheaply; app only with a wedge they can't serve.

## 5. Recommendation & sequencing

1. **Now (low cost, high reach):** keep **tier 1** honest — Custom GPT variants for packs that can work there, app-agnostic phone prompts only where a pasted-text workflow preserves quality.
2. **Watch / align:** **tier 2** (Claude Skills) and **tier 4** (mobile MCP) — the ecosystem bridges; align the format so we're ready, don't build ahead of them.
3. **Gate:** **tier 3** (hosted runtime / app) — only with demonstrated tier-1 demand *and* a monetization plan. This is the pivot from "catalog" to "platform"; decide it deliberately.
4. **Video:** build the pack for Claude Code users (spec'd separately); treat a standalone app as out of scope unless a wedge appears.

## 6. Open decisions (Felix)

- **Monetization** — ✅ **Decided (2026-05-28): open-source + free first; revisit monetization later.** So tier 3 (the hosted runtime — the only cost-bearing tier) is **deferred** until there's a reason *and* a model to charge. Focus goes to the free distribution tiers: **1 (assistant variants)**, **2 (Claude Skills)**, **4 (mobile MCP)**. A hosted runtime returns to the table only on demonstrated demand.
- **Brand surface** — do assistant variants carry Skill Market branding/attribution when deployed as someone's Custom GPT/Gem?
- **Quality bar on phone** — a flattened variant loses the multi-agent critique loop; decide whether phone variants are "lite" (clearly labeled) vs. held to the same bar.

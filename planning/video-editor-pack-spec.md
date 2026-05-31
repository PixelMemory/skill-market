# Spec — Transcript-Driven Video-Editor Pack

> **What this is**: a design spec for a video-editing pack that edits *existing footage* from text/script. Build only if approved; this is the blueprint, not the pack.
> **Read when**: deciding whether to add a video pack.
> **Companion**: [distribution-strategy.md](distribution-strategy.md) (why this is Claude-Code-first, not phone-reachable yet), [roles.md](../spec/roles.md).
> **Last reviewed**: 2026-05-29

---

## Scope — what it does and (importantly) doesn't

**Does:** edit *existing* footage driven by text. Two modes:
- **Transcript-cut** (Descript-style): transcribe the video, then cut by editing the transcript — remove filler ("um", false starts), long silences, off-topic spans, and flagged bad takes; tighten to a target length.
- **Script-match**: given a target script/outline, select and order the takes/segments that best match it, and flag lines with no good take.

Then: burn/attach **captions**, splice **intro/outro and B-roll cues**, normalize audio, and **render**.

**Does NOT:** generate net-new video from a prompt (Sora/Runway/Veo territory) — that's a different capability gated on external generation APIs and out of scope for v1. Keeping to *edit existing footage* makes the pack deterministic, honest, and reviewable.

This is the agent-shaped, reliable slice of "video from text" — the part where editorial judgment over real assets beats a one-shot generator.

## Visual grounding (narration/recap edits) — added 2026-05-29 from dogfood

A third use pattern surfaced while dogfooding on real footage (a Dragon Ball Z episode recap, dubbed via TTS): the script doesn't match the *speech* — it describes the *picture* ("Vegeta, ascended beyond Super Saiyan…" laid over the shot). The transcript is useless here; the captions make **visual claims** that must be grounded in pixels. The failure modes, both hit live: (a) naming the wrong character — look-alikes like Vegeta vs. Future Trunks in near-identical Saiyan armor; (b) a clip crossing a scene cut so the caption lands on the wrong shot.

The pack now bakes in a verification step (`video-lead` step 4b, `transcript-editor` step 4b, `render-engineer`):
- **View the frame, don't guess.** Sample a representative frame of each shot and actually look at it — timecode + memory mislead.
- **Confirm known entities against a reference image.** Fetch a canonical image (e.g. a wiki thumbnail) and match *distinguishing* features + scene context; one ambiguous cue (hair color alone) is the look-alike trap.
- **Name only what's confirmed;** otherwise describe generically or flag the gap.
- **One span = one shot.** Detect scene cuts; keep each span inside a single continuous take; freeze-hold the last frame to fill a longer narration line rather than crossing the cut.
- The EDL records `verified_entity` + `reference` for auditability.

This is the v1, on-demand form of a future **visual-shot-index** (sample → VLM-tag frames → retrieve the shots matching each script line), which would automate shot *selection*, not just *verification*.

## Role & placement

- **New role:** `video-editor` — "Edits existing footage from a transcript or script (cut, caption, assemble, render)." Add to `spec/roles.md`.
- **Category:** `creative` (already defined: "Image, audio, video generation pipelines").
- **Audience:** content creators, marketers, educators, podcasters, solo founders making explainer/social clips.

## Agents (manager + 2 workers, mirroring the engineer family)

1. **`video-lead`** (manager) — intake (raw video + script/intent + target length/style), confirm environment in one round (ffmpeg? whisper or a transcription API? fonts/assets?), set up reproducible scaffolding, run a **smoke edit on a short slice**, **checkpoint render time/cost before the full render**, assemble, QC the result against the brief, report.
2. **`transcript-editor`** (worker) — transcribe (whisper / API), then produce a deterministic **Edit Decision List (EDL)** from the text per the chosen mode (cut filler/silence/off-script/bad takes; or select takes that match the script) + a **caption file** (SRT/VTT). This is the "edit from text" core — it reasons over the transcript; **and for narration/recap edits it also grounds visual claims in the frames** (verify each named entity against a reference image; one span = one shot).
3. **`render-engineer`** (worker) — execute the EDL with ffmpeg / MoviePy / Remotion (cut, concat, burn captions, add intro/outro/B-roll, audio-normalize), **delegating heavy code to Codex when available and reviewing diffs** (same pattern as `training-engineer`/`implementation-engineer`). Renders to the output path; reproducible from the EDL + config.

## Inputs / outputs

**Inputs:** `video_path` (required); `script_or_intent` (target script to match, or an editing instruction like "remove filler + silences, add captions, cut to 60s"); `edit_mode` (`transcript-cut` | `script-match`); `captions` (bool/style); `compute_budget`; `use_codex`.

**Outputs:** the **EDL** (JSON — the auditable cut list), a **caption file** (SRT/VTT), the **rendered video**, and a **change log** (what was cut and why, what couldn't be matched).

## Reproducibility & honesty rules

- The **EDL is the source of truth** — the render is a pure function of EDL + source, so a re-run is bit-stable and a human can inspect/override the cuts before rendering.
- **Never fabricate footage or audio** that wasn't in the source (no invented voiceover claimed as the speaker; TTS, if used, is labeled).
- **Checkpoint render time/cost** before a long render (a feature-length 4K render is real compute).
- **Report honestly** what the script asked for that the footage couldn't deliver (missing lines → flagged, not faked).

## Environment-gating & dogfood feasibility

- Needs **ffmpeg** + a transcription path (**whisper** locally or an API) + the media files and fonts. **Neither ffmpeg nor whisper is present in the in-house env** (checked 2026-05-28) — so, like `finetune-runner`, it would ship **`tested: false`** until run on a real machine.
- **A cheap real dogfood is feasible** on any machine with ffmpeg+whisper: cut filler/silence from a 30–60s clip and burn captions, exit 0. That earns `tested: true` and a real example. Worth doing before listing it as "verified."

## Recommendation

- **Build it for the Claude Code audience** — it's a legitimate, well-scoped `creative` role and fills a zero-coverage category.
- **Sequence it after the tier-1 phone-reach work** (per distribution-strategy.md): video is the *least* phone-portable pack, so it doesn't advance the bigger-market goal — build it for its own (creator) audience, not for reach.
- **Do not** pursue a standalone video *app* on spec; pack-first validates demand against funded incumbents cheaply.
- **Decision is Felix's** — this spec is ready to turn into a pack (manager + 2 workers + manifest + README + example) on approval; a real ffmpeg/whisper dogfood would flip it to `tested: true`.

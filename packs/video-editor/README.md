# Video Editor

**Edits *existing* footage from a transcript or script — cut filler/silence, match a script, add captions, assemble, and render — for creators, marketers, and educators who'd rather edit by text than by timeline.** It does *not* generate net-new video.

A three-agent team:

- **video-lead** (manager) — confirms environment, builds a **reviewable Edit Decision List before rendering**, smoke-renders a slice, **checkpoints render time**, and QCs the result.
- **transcript-editor** (worker) — transcribes the footage and decides the cuts *from the text* (remove filler/silence/false-starts/off-script, or select takes that match a target script); writes captions; flags script lines with no good take. For **visual/narration edits** (captions describing what's *on screen*), it grounds each named person/place/object against the actual frame + a reference image before binding the caption, and keeps every span inside one shot.
- **render-engineer** (worker) — executes the EDL with **ffmpeg/MoviePy** (cut, concat, burn captions, intro/outro/B-roll, audio-normalize). Delegates fiddly code to the **Codex CLI** when available and reviews every diff; native fallback.

## What you give it

- `video_path` — the source footage (never modified in place).
- `script_or_intent` — a target script to match, **or** an instruction like *"remove filler + silences, add captions, cut to ~60s"*.
- Optional: `edit_mode` (`transcript-cut` | `script-match`), `captions`, `compute_budget`, `use_codex`.

## What you get back

- An **Edit Decision List** (JSON) — the deterministic, **human-reviewable** cut list (kept/cut spans + reasons). The render is a pure function of this + the source.
- A **caption file** (SRT/VTT) timed to the output.
- The **rendered video**, plus a **change log** (what was cut; any uncovered script lines).

## Compatibility

| Platform | Status | Tested | Notes |
|---|---|---|---|
| Claude Code | supported | ☐ not yet | Requires **ffmpeg** + a transcription path (whisper locally or an API). A real render is gated on your media + tools, so it isn't exercised in-house. Codex CLI optional. |
| GPT | unsupported | ☐ not applicable | Custom GPT cannot run ffmpeg/MoviePy, transcribe local media, smoke-render, or produce reproducible render artifacts. |

### Required tools

- **shell** + **code execution** — run ffmpeg/transcription/MoviePy (and the Codex CLI if present).
- **read/write/edit file** — transcript, EDL, captions, render scripts, config.

External: **ffmpeg** (mandatory for rendering) and a **transcription** path — `whisper` locally or a transcription API. Optional: the **Codex CLI** for delegating fiddly render code.

## Install

```bash
npx skillmarket install video-editor
# or from a local checkout:
node cli/bin/skill-market.js install packs/video-editor /your/project --local
```

Installs the three agents into `.claude/agents/`.

## Trying it out

> Use the video-lead subagent. video_path: ./raw/interview-take.mp4. script_or_intent: "remove filler and long pauses, add burned-in captions, cut to ~60s". use_codex: auto.

The lead transcribes, builds the cut list, and **shows you the EDL to approve before it spends time rendering**.

## Edge cases & known limits

- **No ffmpeg**: it still produces the EDL + captions for you to render elsewhere, but can't render here.
- **No transcription tool**: supply a transcript, or it stops — it won't guess the words.
- **Footage doesn't cover the script** (`script-match`): you get the best partial cut with every uncovered line flagged — never faked with unrelated footage.
- **Generation is out of scope**: this edits real footage; it won't invent shots (that's Sora/Runway territory).
- **Real execution is env-gated**: the design, EDL flow, and render-time checkpoint are built and validated, but an end-to-end render needs your media + ffmpeg/whisper — so the platform is `tested: false` until that run (a 30–60s clip flips it to verified).

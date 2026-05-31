# Example input (illustrative)

> The design, EDL flow, and render-time checkpoint are complete, but a real render needs your media + ffmpeg/whisper — so this walkthrough is **illustrative**, not a captured run (the pack is `tested: false` until a real clip is run).

A creator has a raw talking-head recording at `./raw/interview-take.mp4` (a 4:10 single-take answer, lots of "um"s and pauses) and wants a tight, captioned social cut.

In Claude Code:

> Use the video-lead subagent. video_path: ./raw/interview-take.mp4. script_or_intent: "remove filler and long pauses, add burned-in captions, cut to ~60s". use_codex: auto.

The lead:

1. Checks the environment — `ffmpeg` present, `whisper` available, Codex on PATH — and confirms the target (≤60s, 9:16, burned-in captions) in one round.
2. Scaffolds `./video/interview-take-60s/` and pins the source by checksum (never modified).
3. Dispatches `transcript-editor`: transcribe (timestamped) → an Edit Decision List of kept spans → an SRT.
4. **Surfaces the EDL for approval before rendering** (see output).
5. Smoke-renders the first ~15s, then checkpoints the full render time.
6. On approval, `render-engineer` executes the EDL (cut, concat, burn captions, audio-normalize) to `renders/`.

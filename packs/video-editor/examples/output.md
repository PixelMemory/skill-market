# Example output (illustrative)

### The Edit Decision List (surfaced for approval *before* rendering)

`edl/interview-take-60s.json` (excerpt) — the source of truth; cheap to edit, the render is not:

```json
{
  "source": "raw/interview-take.mp4",
  "source_sha256": "9f2c…",
  "target": { "duration_s": 60, "aspect": "9:16", "captions": "burned-in" },
  "kept": [
    { "in": 4.20,  "out": 18.85, "reason": "main answer — opening point" },
    { "in": 41.10, "out": 58.40, "reason": "best take of the example (earlier take at 22s abandoned)" },
    { "in": 92.30, "out": 119.05, "reason": "closing takeaway" }
  ],
  "cut": [
    { "in": 0.00,  "out": 4.20,  "reason": "pre-roll / throat-clear" },
    { "in": 18.85, "out": 41.10, "reason": "filler + 6.2s pause + false start" },
    { "in": 58.40, "out": 92.30, "reason": "off-topic tangent" }
  ]
}
```

Change log: **−3:11 removed** (filler/pauses ×7, one abandoned take, one tangent) → **0:58 kept**. No script-match gaps (intent was a clean-up, not a script).

### The render-time checkpoint

> Smoke render passed (first 15s, captions burned, exit 0). Full render estimate:
> ~50s wall-clock at 1080×1920 / 30fps on this laptop (CPU encode), $0. Output: ~58s,
> mp4, burned-in captions, at `./video/interview-take-60s/renders/`. Proceed?

### `captions/interview-take-60s.srt` (excerpt)

```srt
1
00:00:00,000 --> 00:00:03,400
The biggest mistake I see is shipping before you've talked to a single user.

2
00:00:03,400 --> 00:00:07,900
So the first thing we did was just call ten of them.
```

The lead reports:

> Done. `interview-take-60s`:
> - EDL: `./video/interview-take-60s/edl/interview-take-60s.json` (edit/override here, then re-render)
> - Captions: `./video/interview-take-60s/captions/interview-take-60s.srt`
> - Render: `./video/interview-take-60s/renders/2026-05-28/cut.mp4` (0:58, 1080×1920, burned-in captions)
> - Reproduce: `python src/render.py --edl edl/interview-take-60s.json` (render = EDL + source).
> Nothing was fabricated — every kept span maps to real footage; the abandoned take at 0:22 was dropped in favor of the cleaner one at 0:41.

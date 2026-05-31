/**
 * Anonymous pack-feedback endpoint.
 *
 * Accepts JSON POSTs from the `skillmarket feedback` command with the shape:
 *   { event: "feedback", pack_id, pack_version?, platform,
 *     worked: boolean, used: "once" | "few" | "regular", note?, ts }
 *
 * The `used` field is the retention signal the project's success metric depends
 * on (install telemetry can only count installs, not second use). The command
 * is user-initiated and shows the payload before sending. Server-side we
 * defensively re-validate, drop anything unexpected, log to console (Vercel
 * function logs), and optionally append to a JSONL file when TELEMETRY_LOG_FILE
 * is set. No IP, no cookies, no headers beyond User-Agent.
 */

import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";

export const runtime = "nodejs";

const USED_VALUES = ["once", "few", "regular"] as const;
type Used = (typeof USED_VALUES)[number];

interface FeedbackEvent {
  event: "feedback";
  pack_id: string;
  pack_version?: string;
  platform: string;
  worked: boolean;
  used: Used;
  note?: string;
  ts: string;
}

function isStr(v: unknown): v is string {
  return typeof v === "string" && v.length > 0 && v.length < 200;
}

function validate(body: unknown): FeedbackEvent | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  if (b.event !== "feedback") return null;
  if (!isStr(b.pack_id)) return null;
  if (!isStr(b.platform)) return null;
  if (typeof b.worked !== "boolean") return null;
  if (!USED_VALUES.includes(b.used as Used)) return null;
  if (!isStr(b.ts)) return null;
  const out: FeedbackEvent = {
    event: "feedback",
    pack_id: b.pack_id,
    platform: b.platform,
    worked: b.worked,
    used: b.used as Used,
    ts: b.ts,
  };
  if (isStr(b.pack_version)) out.pack_version = b.pack_version;
  // Note is free text; cap it defensively and keep it single-line.
  if (typeof b.note === "string" && b.note.trim()) {
    out.note = b.note.replace(/\s+/g, " ").trim().slice(0, 280);
  }
  return out;
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const event = validate(body);
  if (!event) {
    return NextResponse.json({ ok: false, error: "invalid_event" }, { status: 400 });
  }

  console.log("[telemetry/feedback]", JSON.stringify(event));

  const logFile = process.env.TELEMETRY_LOG_FILE;
  if (logFile) {
    try {
      const dir = path.dirname(logFile);
      fs.mkdirSync(dir, { recursive: true });
      fs.appendFileSync(logFile, JSON.stringify(event) + "\n", "utf8");
    } catch (e) {
      console.warn("[telemetry/feedback] file append failed:", e);
    }
  }

  return NextResponse.json({ ok: true });
}

export function GET() {
  return NextResponse.json(
    { ok: true, hint: "POST pack feedback events here." },
    { status: 200 },
  );
}

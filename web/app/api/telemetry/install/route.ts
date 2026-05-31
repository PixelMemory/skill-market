/**
 * Anonymous install-event endpoint.
 *
 * Accepts JSON POSTs from the `skillmarket` CLI with the shape:
 *   { event: "install", pack_id, pack_version, platform, success,
 *     ts, error_class? }
 *
 * The CLI only sends events after the user has opted in. Server-side we
 * defensively re-validate the payload, drop anything unexpected, log to
 * console (so it shows up in Vercel function logs), and optionally append
 * to a local JSONL file in development when TELEMETRY_LOG_FILE is set.
 *
 * No request headers other than User-Agent are logged. No IP, no cookies.
 */

import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";

export const runtime = "nodejs";

interface InstallEvent {
  event: "install";
  pack_id: string;
  pack_version?: string;
  platform: string;
  success: boolean;
  ts: string;
  error_class?: string;
}

function isStr(v: unknown): v is string {
  return typeof v === "string" && v.length > 0 && v.length < 200;
}

function validate(body: unknown): InstallEvent | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  if (b.event !== "install") return null;
  if (!isStr(b.pack_id)) return null;
  if (!isStr(b.platform)) return null;
  if (typeof b.success !== "boolean") return null;
  if (!isStr(b.ts)) return null;
  const out: InstallEvent = {
    event: "install",
    pack_id: b.pack_id,
    platform: b.platform,
    success: b.success,
    ts: b.ts,
  };
  if (isStr(b.pack_version)) out.pack_version = b.pack_version;
  if (isStr(b.error_class)) out.error_class = b.error_class;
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

  console.log("[telemetry/install]", JSON.stringify(event));

  const logFile = process.env.TELEMETRY_LOG_FILE;
  if (logFile) {
    try {
      const dir = path.dirname(logFile);
      fs.mkdirSync(dir, { recursive: true });
      fs.appendFileSync(logFile, JSON.stringify(event) + "\n", "utf8");
    } catch (e) {
      console.warn("[telemetry/install] file append failed:", e);
    }
  }

  return NextResponse.json({ ok: true });
}

export function GET() {
  return NextResponse.json(
    { ok: true, hint: "POST install events here." },
    { status: 200 },
  );
}

import fs from "node:fs";
import path from "node:path";
import { sendFeedbackEvent } from "./telemetry.js";
import { info, ok, dim, line, prompt, ask, choose, UserError } from "./util.js";

const USAGE_OPTIONS = [
  { value: "once", label: "Just once so far" },
  { value: "few", label: "A few times" },
  { value: "regular", label: "Regularly — it's part of my workflow" },
];
const USAGE_VALUES = USAGE_OPTIONS.map((o) => o.value);

/**
 * `skillmarket feedback <pack-id>` — collect a thumbs up/down, a usage-frequency
 * answer (the retention signal the project's success metric depends on), and an
 * optional note, then send a single anonymous feedback event.
 *
 * The "how often have you used it" answer is the point of this command: install
 * telemetry can only count installs, never whether a pack earned a second use.
 *
 * args: {
 *   pack: string,                    // pack id (required)
 *   target?: string,                 // where it was installed; used to read the version from the install log (default ".")
 *   worked?: boolean,                // skip the "did it work" prompt
 *   used?: "once"|"few"|"regular",   // skip the frequency prompt
 *   note?: string,                   // skip the note prompt
 *   platform?: string,               // default: from install log, else "claude-code"
 *   noTelemetry?: boolean,           // build + print the event but DON'T send
 *   yes?: boolean,                   // skip the final send confirmation
 * }
 */
export async function feedback(args) {
  const packId = (args.pack ?? "").trim();
  if (!packId) {
    throw new UserError(
      "feedback requires a pack id. e.g. skillmarket feedback code-review-assistant",
    );
  }

  // Enrich from the local install log if present. This reads only what `install`
  // already wrote (version + platform) — it collects nothing new.
  const fromLog = readInstallLog(args.target ?? ".", packId);

  // 1. Did it work?
  let worked = args.worked;
  if (typeof worked !== "boolean") {
    worked = await prompt(`Did "${packId}" work for you?`, { defaultYes: true });
  }

  // 2. How often have you used it? — the retention signal.
  let used = args.used;
  if (!USAGE_VALUES.includes(used)) {
    used = await choose("How many times have you used it?", USAGE_OPTIONS, {
      fallback: null,
    });
  }
  if (!USAGE_VALUES.includes(used)) {
    throw new UserError(
      "feedback needs a usage answer when it can't prompt.\n" +
        "  Pass one of:  --used once  |  --used few  |  --used regular",
    );
  }

  // 3. Optional free-text note.
  let note = typeof args.note === "string" ? args.note : "";
  if (!note) {
    note = await ask("Anything to add? (optional, Enter to skip):", { fallback: "" });
  }
  note = sanitizeNote(note);

  const event = {
    event: "feedback",
    pack_id: packId,
    platform: args.platform ?? fromLog.platform ?? "claude-code",
    worked: Boolean(worked),
    used,
    ts: new Date().toISOString(),
  };
  if (fromLog.version) event.pack_version = fromLog.version;
  if (note) event.note = note;

  // Transparent: show exactly what will leave the machine.
  line();
  info("Feedback to send (anonymous — no paths, no identifiers):");
  for (const [k, v] of Object.entries(event)) dim(`  ${k}: ${v}`);
  line();

  if (args.noTelemetry) {
    dim("--no-telemetry: not sent. (Re-run without the flag to send.)");
    return { sent: false, event };
  }

  if (!args.yes) {
    const send = await prompt("Send this feedback now?", { defaultYes: true });
    if (!send) {
      dim("Not sent.");
      return { sent: false, event };
    }
  }

  const sent = await sendFeedbackEvent(event);
  if (sent) {
    ok("Thanks — feedback sent.");
  } else {
    dim("Couldn't reach the registry; nothing was stored. (Feedback never blocks anything.)");
  }
  return { sent, event };
}

/**
 * Read the pack version + platform from the install log `install` writes at
 * <target>/.skill-market/installed/<pack>.log. Best-effort; returns {} on miss.
 */
function readInstallLog(target, packId) {
  try {
    const logFile = path.join(
      path.resolve(target),
      ".skill-market",
      "installed",
      `${packId}.log`,
    );
    if (!fs.existsSync(logFile)) return {};
    const text = fs.readFileSync(logFile, "utf8");
    const version = text.match(/\bv([0-9][^)\s]*)\)/)?.[1]; // "# Pack: Name (id vX.Y.Z)"
    const platform = text.match(/# Platform:\s*([^\s(]+)/)?.[1]; // "# Platform: claude-code (type: ...)"
    return { version, platform };
  } catch {
    return {};
  }
}

function sanitizeNote(s) {
  if (typeof s !== "string") return "";
  return s.replace(/\s+/g, " ").trim().slice(0, 280);
}

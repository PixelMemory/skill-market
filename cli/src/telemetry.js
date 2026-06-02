import { loadConfig, saveConfig } from "./config.js";
import { prompt, dim } from "./util.js";

const DEFAULT_ENDPOINT =
  process.env.SKILL_MARKET_TELEMETRY_URL ??
  "https://skill-market-lilac.vercel.app/api/telemetry/install";

// Feedback shares the telemetry origin but a different path. If only the base
// install URL is set, derive the feedback path from it so a single env var
// (SKILL_MARKET_TELEMETRY_URL pointed at .../install) configures both.
const FEEDBACK_ENDPOINT =
  process.env.SKILL_MARKET_FEEDBACK_URL ??
  DEFAULT_ENDPOINT.replace(/\/install$/, "/feedback");

/**
 * Returns true if the user has opted in. If the preference has never been
 * set, prompts the user once and saves their answer.
 *
 * If --no-telemetry was passed at the CLI level, the caller should not call
 * this function at all.
 */
export async function ensureTelemetryConsent() {
  const cfg = loadConfig();
  if (cfg.telemetry === true) return true;
  if (cfg.telemetry === false) return false;

  console.log();
  console.log(
    "Skill Market can report anonymous install events back to the registry.",
  );
  console.log(
    "What's sent: pack ID, platform, success/fail, error class. No file paths.",
  );
  console.log("What's NOT sent: pack contents, project paths, identifiers.");
  dim("You can change this anytime by editing ~/.skill-market/config.json.");
  const yes = await prompt("Enable anonymous install telemetry?", {
    defaultYes: false,
  });
  saveConfig({ telemetry: yes });
  return yes;
}

/**
 * POST a single event to an endpoint. Failure is silent and non-fatal —
 * telemetry must never break a command. Returns true if the POST resolved
 * with an ok status, false otherwise.
 */
async function postEvent(url, event) {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(event),
        signal: controller.signal,
      });
      return Boolean(res && res.ok);
    } finally {
      clearTimeout(timeout);
    }
  } catch {
    // Telemetry failure is non-fatal. Swallow.
    return false;
  }
}

/**
 * Send a single install event. Failure is silent — telemetry must never
 * break the install.
 */
export async function sendInstallEvent(event) {
  return postEvent(DEFAULT_ENDPOINT, event);
}

/**
 * Send a single feedback event (a user-initiated `skillmarket feedback`).
 * Carries the retention signal (how often the pack was used) plus an optional
 * note. Same privacy posture as install: pack id/version, platform, the
 * answers, and a timestamp — no paths, no identifiers.
 */
export async function sendFeedbackEvent(event) {
  return postEvent(FEEDBACK_ENDPOINT, event);
}

export { FEEDBACK_ENDPOINT };

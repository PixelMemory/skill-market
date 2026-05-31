import { ImageResponse } from "next/og";
import { getPackById } from "@/lib/packs";

// Per-pack social-share card. Reads the pack from disk → Node runtime. Rendered
// from the English manifest for both locales (satori has no CJK glyphs); the
// localized og:title/og:description meta carry the translated text.
export const runtime = "nodejs";
export const alt = "A Skill Market agent skill pack";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image({ params }: { params: { locale: string; id: string } }) {
  const pack = getPackById(params.id);
  const name = pack?.name ?? "Skill Market";
  const role = pack?.role ?? "agent skill pack";
  const agents = pack?.agents.length ?? 0;
  const tested =
    pack?.compatibility.platforms.some((p) => p.id === "claude-code" && p.tested) ?? false;
  const desc = firstClause(pack?.description ?? "");

  const chip = (text: string, bg: string, fg: string) => (
    <div
      style={{
        display: "flex",
        fontSize: 26,
        backgroundColor: bg,
        color: fg,
        padding: "8px 18px",
        borderRadius: "9999px",
      }}
    >
      {text}
    </div>
  );

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#fafaf9",
          padding: "80px",
          color: "#1c1917",
        }}
      >
        <div style={{ display: "flex", fontSize: 30, color: "#78716c", letterSpacing: "0.04em" }}>
          SKILL MARKET
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: 72,
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
              maxWidth: "1000px",
            }}
          >
            {name}
          </div>
          {desc ? (
            <div style={{ display: "flex", fontSize: 30, color: "#57534e", marginTop: "24px", maxWidth: "1000px" }}>
              {desc}
            </div>
          ) : null}
        </div>
        <div style={{ display: "flex", gap: "14px" }}>
          {chip(role, "#e7e5e4", "#44403c")}
          {chip(`${agents} agent${agents === 1 ? "" : "s"}`, "#e7e5e4", "#44403c")}
          {tested ? chip("tested on Claude Code", "#d1fae5", "#047857") : null}
        </div>
      </div>
    ),
    { ...size },
  );
}

/** First sentence/clause of the description, truncated at a word boundary. */
function firstClause(text: string): string {
  const first = text.split(". ")[0].trim();
  if (!first) return "";
  if (first.length <= 130) return first.endsWith(".") ? first : `${first}.`;
  return first.slice(0, 130).replace(/\s+\S*$/, "") + "…";
}

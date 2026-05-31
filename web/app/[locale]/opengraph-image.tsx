import { ImageResponse } from "next/og";

// Home social-share card. Rendered in English for both locales: satori's default
// font has no CJK glyphs, and the localized og:title/og:description meta (set in
// the layout) are what social platforms display as text. The image is branding.
export const alt =
  "Skill Market — a pre-built team of agents for the job you actually have";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#1c1917",
          padding: "80px",
          color: "#fafaf9",
        }}
      >
        <div style={{ display: "flex", fontSize: 34, color: "#a8a29e", letterSpacing: "-0.02em" }}>
          Skill Market
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: 66,
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
              maxWidth: "960px",
            }}
          >
            A pre-built team of agents for the job you actually have.
          </div>
          <div style={{ display: "flex", fontSize: 30, color: "#a8a29e", marginTop: "28px" }}>
            Install a role — code reviewer, researcher, analyst — in one command.
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 26, color: "#78716c" }}>
          Open-source agent skill packs · Apache-2.0
        </div>
      </div>
    ),
    { ...size },
  );
}

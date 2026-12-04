import { ImageResponse } from "next/og";

/**
 * Generated OG share card (1200×630) — site palette, no binary asset to
 * keep in sync. The App Router serves it at /opengraph-image and applies
 * it to every route that doesn't define its own.
 */

export const alt = "Sohan Bhattacharya — Software Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "linear-gradient(135deg, #0B1012 0%, #111618 55%, #17201F 100%)",
          color: "#F3F4F6",
        }}
      >
        {/* Top row — nameplate */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            fontSize: 28,
            letterSpacing: "0.22em",
            color: "#9CA3AF",
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 999,
              background: "#6EE7B7",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#08110F",
              fontSize: 22,
              letterSpacing: 0,
              fontWeight: 700,
            }}
          >
            S.
          </div>
          <div>SOHAN</div>
        </div>

        {/* Middle — the headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", fontSize: 88, fontWeight: 500, lineHeight: 1.08 }}>
            A lot to learn.
          </div>
          <div style={{ display: "flex", fontSize: 88, fontWeight: 500, lineHeight: 1.08, color: "#6EE7B7" }}>
            A lot to build.
          </div>
        </div>

        {/* Bottom — role line + accent */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 26, color: "#9CA3AF" }}>
            CSE student · Developer · Experimenter
          </div>
          <div style={{ display: "flex", width: 120, height: 6, borderRadius: 999, background: "#6EE7B7" }} />
        </div>
      </div>
    ),
    { ...size },
  );
}

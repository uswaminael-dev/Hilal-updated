import { ImageResponse } from "next/og";

export const alt = "Hilal — Gregorian & Hijri Calendar";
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
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #0b0e1a 0%, #151a30 55%, #1a2036 100%)",
          position: "relative",
        }}
      >
        {/* Aurora glow, echoing AmbientBackdrop */}
        <div
          style={{
            position: "absolute",
            top: -200,
            right: -150,
            width: 700,
            height: 700,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(45,212,191,0.35) 0%, rgba(45,212,191,0) 70%)",
            display: "flex",
          }}
        />

        {/* Crescent moon — a light circle with a background-colored
            circle offset on top, the same masking technique as the
            SVG app icon, using only basic shapes (safer than
            box-shadow tricks under Satori's CSS subset). */}
        <div
          style={{
            width: 140,
            height: 140,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #f4d78c 0%, #d4af37 100%)",
            marginBottom: 40,
            display: "flex",
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -14,
              left: 34,
              width: 122,
              height: 122,
              borderRadius: "50%",
              background: "#0b0e1a",
              display: "flex",
            }}
          />
        </div>

        <div
          style={{
            fontSize: 40,
            color: "#d4af37",
            marginBottom: 8,
            display: "flex",
          }}
        >
          هلال
        </div>

        <div
          style={{
            fontSize: 64,
            fontWeight: 600,
            color: "#f4f1ea",
            letterSpacing: -1,
            display: "flex",
          }}
        >
          Hilal
        </div>

        <div
          style={{
            fontSize: 26,
            color: "#8b92a8",
            marginTop: 16,
            display: "flex",
          }}
        >
          Gregorian &amp; Hijri Calendar, unified
        </div>
      </div>
    ),
    { ...size }
  );
}

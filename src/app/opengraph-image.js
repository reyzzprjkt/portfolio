import { ImageResponse } from "next/og";

export const alt = "Rizqi (@reyzzprjkt) — Freelance Vibe Engineer";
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
          justifyContent: "center",
          padding: "72px 84px",
          background: "#ffffff",
          color: "#0f1419",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://avatars.githubusercontent.com/u/329869979?v=4"
            width={132}
            height={132}
            style={{ borderRadius: "50%", objectFit: "cover" }}
            alt=""
          />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.05 }}>Rizqi</div>
            <div style={{ fontSize: 34, color: "#536471" }}>@reyzzprjkt</div>
          </div>
        </div>
        <div style={{ marginTop: 44, fontSize: 40, lineHeight: 1.35, maxWidth: 980 }}>
          Freelance vibe engineer dari Ngoro, Jombang. Desain dan bangun website
          yang terasa hidup, detail, dan enak dipakai.
        </div>
        <div
          style={{
            marginTop: 40,
            display: "flex",
            alignItems: "center",
            gap: 18,
            fontSize: 30,
            color: "#536471",
          }}
        >
          <span
            style={{
              background: "#0f1419",
              color: "#ffffff",
              borderRadius: 999,
              padding: "10px 28px",
              fontWeight: 700,
            }}
          >
            Just Do It.
          </span>
          <span>reyzzprjkt.my.id</span>
        </div>
      </div>
    ),
    size,
  );
}

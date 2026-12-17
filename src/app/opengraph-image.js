import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const alt = "ReyzzPrjkt — Selamat datang di tempat gabut saya";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const [adjust, other] = await Promise.all([
    readFile(path.join(process.cwd(), "public/fonts/adjust-smile.otf")),
    readFile(path.join(process.cwd(), "public/fonts/other-hand.otf")),
  ]);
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
          background: "#f2f1ee",
          color: "#101014",
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline" }}>
          <span style={{ fontFamily: "Adjust Smile", fontSize: 170 }}>Reyzz</span>
          <span style={{ fontFamily: "Other Hand", fontSize: 170, color: "#1659c4", transform: "translateY(14px)" }}>Prjkt</span>
        </div>
        <div style={{ marginTop: 28, fontSize: 40, fontFamily: "sans-serif" }}>
          Selamat datang di tempat gabut saya.
        </div>
        <div
          style={{
            marginTop: 36,
            display: "flex",
            background: "#101014",
            color: "#ffffff",
            padding: "14px 36px",
            fontSize: 26,
            letterSpacing: 4,
            fontFamily: "monospace",
          }}
        >
          REYZZPRJKT.MY.ID
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Adjust Smile", data: adjust, style: "normal" },
        { name: "Other Hand", data: other, style: "normal" },
      ],
    },
  );
}

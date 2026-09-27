import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { content } from "@/content";

export const ogSize = { width: 1200, height: 630 };

const font = (file: string) => readFile(join(process.cwd(), "src/app/fonts/og", file));
const ACCENT = "#f08a3c"; // ≈ default --accent; OG renderers can't resolve CSS variables

type Props = { eyebrow: string; title: string; subtitle: string; image?: string; footer?: string };

/** Shared OG template: every route's card is generated from content at build time. */
export async function renderOg({ eyebrow, title, subtitle, image, footer }: Props) {
  const [semibold, regular, mono] = await Promise.all([font("Geist-SemiBold.ttf"), font("Geist-Regular.ttf"), font("GeistMono-Regular.ttf")]);
  const cover = image ? `data:image/png;base64,${(await readFile(join(process.cwd(), "public", image))).toString("base64")}` : null;
  const { profile } = content;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#0c0c0f",
          backgroundImage: "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
          color: "#f4f4f6",
          fontFamily: "Geist",
          padding: 64,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "space-between", paddingRight: cover ? 40 : 0 }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontFamily: "GeistMono", fontSize: 22, color: ACCENT }}>{eyebrow}</div>
            <div style={{ fontSize: cover ? 72 : 88, fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1, marginTop: 24 }}>{title}</div>
            <div style={{ fontSize: 30, color: "#a9abb3", marginTop: 20, lineHeight: 1.3, maxWidth: 720 }}>{subtitle}</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: "GeistMono", fontSize: 20, color: "#8b8e98" }}>
            <div style={{ display: "flex", flexShrink: 0, alignItems: "center", justifyContent: "center", width: 44, height: 44, border: "1.5px solid #3a3a43", borderRadius: 10, color: "#f4f4f6" }}>
              {profile.initials}
            </div>
            <div style={{ display: "flex", whiteSpace: "nowrap", overflow: "hidden", maxWidth: cover ? 560 : 1000 }}>{footer ?? profile.name}</div>
          </div>
        </div>
        {cover && (
          <div style={{ display: "flex", alignItems: "center" }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- satori renders <img>, not next/image */}
            <img src={cover} width={440} height={275} style={{ borderRadius: 16, border: "1.5px solid #34343c" }} alt="" />
          </div>
        )}
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Geist", data: regular, weight: 400 },
        { name: "Geist", data: semibold, weight: 600 },
        { name: "GeistMono", data: mono, weight: 400 },
      ],
    },
  );
}

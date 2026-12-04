import { ogSize, renderOg } from "@/lib/og";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Performance, measured";

export default function Image() {
  return renderOg({
    eyebrow: "/stats",
    title: "Performance, measured",
    subtitle: "Real Core Web Vitals from your visit and first-load JS per route, from the latest build.",
  });
}

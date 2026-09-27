import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Absolute site origin for sitemap, OG, JSON-LD. */
export function siteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

export const isExternal = (href: string) => /^https?:\/\//.test(href);

const monthFmt = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

/** "2025-05" → "May 2025"; "present" → "Present". */
export function formatYearMonth(value: string): string {
  if (value === "present") return "Present";
  const [y, m] = value.split("-").map(Number);
  return monthFmt.format(new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, 1)));
}

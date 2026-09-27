import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { MotionProvider } from "@/components/motion/motion-provider";
import { CaseStudyLayer } from "@/components/features/case-study/case-study-layer";
import { CommandCenter } from "@/components/features/shell/command-center";
import { SampleBanner } from "@/components/features/shell/sample-banner";
import { SiteFooter } from "@/components/features/shell/site-footer";
import { SiteHeader } from "@/components/features/shell/site-header";
import { WebVitalsReporter } from "@/components/features/stats/web-vitals-reporter";
import { content } from "@/content";
import { personJsonLd, serializeJsonLd } from "@/lib/json-ld";
import { themeInitScript } from "@/lib/theme";
import { siteUrl } from "@/lib/utils";
import "./globals.css";

// Self-hosted variable fonts: no network at build, no layout shift (size-adjusted fallback metrics).
const sans = localFont({
  src: "./fonts/Geist-Variable.woff2",
  variable: "--font-geist-sans",
  weight: "100 900",
  display: "swap",
  adjustFontFallback: "Arial",
});
const mono = localFont({
  src: "./fonts/GeistMono-Variable.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
  display: "swap",
  adjustFontFallback: false,
});

const { profile, skills } = content;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: profile.seo.title, template: `%s · ${profile.name}` },
  description: profile.seo.description,
  keywords: profile.seo.keywords,
  authors: [{ name: profile.name, url: siteUrl() }],
  creator: profile.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: profile.name,
    title: profile.seo.title,
    description: profile.seo.description,
    url: "/",
  },
  twitter: { card: "summary_large_image", title: profile.seo.title, description: profile.seo.description },
  robots: { index: !profile.isSample, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0c0c0f" },
    { media: "(prefers-color-scheme: light)", color: "#fbfbfc" },
  ],
  colorScheme: "dark light",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="dark" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* Runs before first paint: picks the stored/OS theme so there's never a flash. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(personJsonLd(profile, skills)) }}
        />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only z-50 rounded-md bg-fg px-3 py-2 text-sm text-bg focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <MotionProvider>
          <SampleBanner />
          <SiteHeader />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <SiteFooter />
          <CaseStudyLayer />
          <CommandCenter />
        </MotionProvider>
        <WebVitalsReporter />
      </body>
    </html>
  );
}

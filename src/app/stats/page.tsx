import type { Metadata } from "next";
import { BundlePanel } from "@/components/features/stats/bundle-panel";
import { VitalsPanel } from "@/components/features/stats/vitals-panel";

export const metadata: Metadata = {
  title: "Performance",
  description: "Real Core Web Vitals from your visit and the current first-load JavaScript per route.",
  alternates: { canonical: "/stats" },
};

export default function StatsPage() {
  return (
    <div className="container-page py-16 sm:py-24">
      <p className="eyebrow">/stats</p>
      <h1 className="mt-3 text-h1 font-semibold">Performance, measured</h1>
      <p className="mt-4 max-w-2xl text-fg-muted">
        Claims about speed are cheap. These numbers are your own visit&apos;s Core Web Vitals, collected with{" "}
        <code className="font-mono text-sm text-fg">useReportWebVitals</code>, and the bundle size of every route from the latest production build.
      </p>

      <section aria-labelledby="vitals-h" className="mt-14">
        <h2 id="vitals-h" className="mb-5 font-mono text-xs text-fg-muted">
          core web vitals · this session
        </h2>
        <VitalsPanel />
      </section>

      <section aria-labelledby="bundle-h" className="mt-14">
        <h2 id="bundle-h" className="mb-5 font-mono text-xs text-fg-muted">
          javascript · first load per route
        </h2>
        <BundlePanel />
      </section>
    </div>
  );
}

"use client";

import { useReportWebVitals } from "next/web-vitals";
import { recordVital, type VitalName } from "@/lib/vitals-store";

// Module-level (stable) callback: the hook re-subscribes whenever its argument changes identity.
const report: Parameters<typeof useReportWebVitals>[0] = (metric) => {
  recordVital({
    name: metric.name as VitalName,
    value: metric.value,
    rating: metric.rating,
    route: window.location.pathname,
    navigationType: metric.navigationType,
    at: Date.now(),
  });
};

/** Collects real-user Core Web Vitals for this session; /stats displays them. ~2KB, no network. */
export function WebVitalsReporter() {
  useReportWebVitals(report);
  return null;
}

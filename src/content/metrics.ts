import type { Dashboard, Metric } from "./schema";

/**
 * SAMPLE CONTENT. Generic metric cards — anything numeric on the site.
 * Referenced by id from `dashboard` below and from case-study `metrics` blocks.
 */
export const metrics = [
  {
    id: "payment-volume",
    label: "Payment volume",
    value: 128_400,
    prefix: "$",
    locale: "en-US",
    trend: [2.1, 4.8, 6.2, 9.9, 13.4, 18.1, 24.6, 31.2, 39.8, 52.3, 61.7, 74.0, 88.9, 104.2, 128.4],
    trendLabel: "cumulative, first 15 days (K)",
    description: "Processed through both gateways, launch month.",
  },
  {
    id: "transactions",
    label: "Transactions",
    value: 1_284,
    locale: "en-US",
    trend: [22, 41, 38, 57, 49, 66, 71, 84, 79, 95, 102, 97, 118, 124, 131],
    trendLabel: "per day",
  },
  {
    id: "payment-errors",
    label: "Failed captures",
    value: 0,
    status: { tone: "ok", label: "SLO met · 0 errors" },
    description: "Every successful charge produced exactly one invoice.",
  },
  {
    id: "webhook-p95",
    label: "Webhook p95",
    value: 184,
    suffix: "ms",
    trend: [260, 241, 233, 219, 224, 205, 198, 201, 192, 188, 190, 184],
    trendLabel: "hourly p95",
    status: { tone: "ok", label: "< 250ms target" },
  },
  {
    id: "jobs-processed",
    label: "Jobs processed",
    value: 18_240,
    compact: true,
    locale: "en-US",
    trend: [310, 420, 380, 510, 640, 590, 720, 810, 760, 930, 1010, 1120],
    trendLabel: "per week",
  },
  {
    id: "job-success",
    label: "Job success rate",
    value: 99.2,
    decimals: 1,
    suffix: "%",
    status: { tone: "ok", label: "retries absorb transient LLM errors" },
  },
  {
    id: "api-endpoints",
    label: "REST endpoints",
    value: 33,
    description: "Across three services behind one gateway.",
  },
  {
    id: "containers",
    label: "Containers",
    value: 6,
    description: "One Compose file, one VM.",
  },
] satisfies Metric[];

/** The observability-style panel on the home page. */
export const dashboard = {
  title: "payments.prod",
  window: "last 30 days",
  metricIds: ["payment-volume", "transactions", "payment-errors", "webhook-p95"],
  flow: {
    title: "Payment → invoice pipeline",
    description: "Every captured payment raises exactly one invoice; no human in the loop.",
    live: true,
    liveLabel: "webhooks",
    stages: [
      { id: "checkout", label: "checkout", detail: "client SDK" },
      { id: "webhook", label: "gateway webhook", detail: "POST /webhooks/pay" },
      { id: "verify", label: "signature verify", detail: "HMAC-SHA256" },
      { id: "lock", label: "db txn lock", detail: "SELECT … FOR UPDATE" },
      { id: "invoice", label: "invoice raised", detail: "accounting API", tone: "ok" },
    ],
  },
} satisfies Dashboard;

import type { Dashboard, Metric } from "./schema";

/** Only figures that appear on the résumé or in data/info.md. No invented trends. */
export const metrics = [
  {
    id: "inr-volume",
    label: "Website payments",
    value: 1_000_000,
    prefix: "₹",
    suffix: "+",
    locale: "en-IN",
    compact: true,
    description: "INR 10L+ processed on the website through Razorpay and Cashfree.",
    status: { tone: "neutral", label: "at least ₹10L" },
  },
  {
    id: "workers",
    label: "Haziram workers",
    value: 4000,
    locale: "en-IN",
    description: "Workers on the Haziram production app, across 200+ companies.",
    status: { tone: "neutral", label: "200+ companies" },
  },
  {
    id: "endpoints",
    label: "AlgoNote endpoints",
    value: 33,
    description: "REST endpoints on the 3-service AlgoNote backend.",
  },
  {
    id: "commits",
    label: "Commits",
    value: 1000,
    suffix: "+",
    locale: "en-IN",
    description: "1,000+ commits across about 7 months on the production apps, on a 6-person team.",
    status: { tone: "neutral", label: "about 7 months" },
  },
] satisfies Metric[];

export const dashboard = {
  title: "production",
  window: "from the résumé",
  metricIds: ["inr-volume", "workers", "endpoints", "commits"],
  flow: {
    title: "Checkout → invoice",
    description: "Region picks INR or USD. The server resolves the price. Razorpay is primary, Cashfree is the backup, and n8n / Zoho Flow raises the Zoho Books invoice.",
    live: false,
    stages: [
      { id: "checkout", label: "checkout", detail: "web + mobile" },
      { id: "price", label: "server-side price", detail: "INR or USD" },
      { id: "gateway", label: "Razorpay or Cashfree", detail: "primary / backup" },
      { id: "invoice", label: "Zoho Books invoice", detail: "n8n · Zoho Flow", tone: "ok" },
    ],
  },
} satisfies Dashboard;

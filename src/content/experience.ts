import type { Experience } from "./schema";

/** Bigintsolutions bullets, shared by the flat résumé list and the grouped page. */
const bigint = {
  platform:
    "Rebuilt learn.approachable.dev from a landing page into a learning platform with dashboard, video player, and progress tracking, and shipped the company marketing site. The marketing site produced its first corporate lead within 3 days.",
  checkout:
    "Integrated Razorpay and Cashfree on web and mobile with IP-based country pricing and server-side price resolution. The website processed INR 10L+ in payments.",
  cashfree:
    "Shipped the Cashfree integration in one day for a festive launch. When every test payment failed, a minimal HTML page calling Cashfree directly showed the fault was in the gateway. Cashfree fixed it the next day, with no application code change.",
  invoices:
    "Automated Razorpay-to-Zoho Books invoicing for domestic and international payments, including GST, CGST, SGST, and IGST, using Zoho Flow and self-hosted n8n. Also wired Google Sheets and the website into Zoho Campaigns for bulk email.",
  onboarding:
    "Fixed AI-chat onboarding after Datadog replays, backend logs, and MongoDB showed the cause. Concurrent requests were creating a second session, the profile API sometimes 404'd on the wrong session id, and Heroku dropped anything past 30 seconds. The fix made session creation and the session id consistent, recovered AI data that was already saved, and moved the long work off the request.",
  voice:
    "Evaluated ElevenLabs against OpenAI transcription for a voice food-ordering client. Order phrases were being recognized incorrectly, so the question was which API actually heard them.",
  editor: "Built a chat-based video editing tool that cut editing time from 6–8 hours to 2–3 hours.",
  haziram:
    "Shipped 3 frontend features and an admin-app feature for the Haziram app, used by 4,000+ workers across 200+ companies. Owned Datadog monitoring.",
  vantage:
    "Building Vantage, a US real-estate management product, on PostgreSQL with React, Python, and Docker. Rebuilt a page in that codebase and wrote a Claude Code / Cursor skill that enforces its patterns.",
  spec: "Built a second skill that creates a specification folder and asks clarifying questions before planning.",
  coupon: "Shipped a discount-coupon feature and course-card click tracking with PostHog. Synced pricing from the primary site's database onto a second website.",
  commits:
    "1,000+ commits across about 7 months on the production apps. Deployments, environment config, database setup, and monitoring with Datadog, PostHog, and Microsoft Clarity.",
};

export const experience: Experience[] = [
  {
    id: "bigintsolutions",
    kind: "work",
    organization: "Bigintsolutions",
    title: "Software Developer 1",
    location: "Remote",
    start: "2026-05",
    end: "present",
    summary:
      "Full-stack product work across client requirements, payments, applied AI, workflow automation, and production debugging on a six-person team.",
    highlights: [
      bigint.platform,
      bigint.checkout,
      bigint.cashfree,
      bigint.invoices,
      bigint.onboarding,
      bigint.voice,
      bigint.editor,
      bigint.haziram,
      bigint.vantage,
      bigint.spec,
      bigint.coupon,
      bigint.commits,
    ],
    groups: [
      { label: "Payments", highlights: [bigint.checkout, bigint.cashfree, bigint.invoices] },
      { label: "Applied AI", highlights: [bigint.onboarding, bigint.voice, bigint.editor, bigint.spec] },
      { label: "Product", highlights: [bigint.platform, bigint.haziram, bigint.vantage, bigint.coupon, bigint.commits] },
    ],
    results: [
      "INR 10L+",
      "in one day",
      "fixed it the next day",
      "from 6–8 hours to 2–3 hours",
      "4,000+ workers across 200+ companies",
      "first corporate lead within 3 days",
      "1,000+ commits",
    ],
    stack: ["React", "Next.js", "Node.js", "Python", "PostgreSQL", "MongoDB", "Razorpay", "Cashfree", "n8n", "Datadog", "ElevenLabs", "OpenAI"],
  },
  {
    id: "nexisparkx",
    kind: "work",
    organization: "NexisparkX Technologies",
    title: "MERN Stack Intern",
    location: "Remote",
    start: "2026-04",
    end: "2026-05",
    summary: "Migrated a production database and built the admin dashboard for NX Solution's Smart Ecosystem.",
    highlights: ["Moved the production database from Supabase to MongoDB with zero data loss.", "Built the admin dashboard on the MERN stack."],
    results: ["zero data loss"],
    stack: ["MongoDB", "Express", "React", "Node.js"],
  },
  {
    id: "reelife",
    kind: "work",
    organization: "Reelife Private Limited",
    title: "Full Stack Developer Intern",
    location: "Remote",
    start: "2025-06",
    end: "2025-08",
    summary: "Shipped interface and API work for an internal e-commerce platform.",
    highlights: ["Delivered 10+ production React components and Node.js / Express REST routes.", "Debugged API failures with Postman."],
    results: ["10+ production React components"],
    stack: ["React", "Node.js", "Express"],
  },
  {
    id: "iiit-ranchi",
    kind: "education",
    organization: "Indian Institute of Information Technology, Ranchi",
    title: "B.Tech, Computer Science and Engineering",
    location: "Ranchi",
    start: "2022-08",
    end: "2026-05",
    summary: "CGPA 7.83.",
    results: ["CGPA 7.83"],
    // Strongest first: the homepage shows the first one and folds the rest behind "Show more".
    highlights: [
      "Anthropic certification: Building with the Claude API (tool use, function calling, prompt engineering, RAG, MCP, agents and workflows).",
      "LeetCode: 430+ problems solved, 1,799 rating, 40+ contests, 93-day problem-of-the-day streak.",
      "CBSE Class XII 93% and Class X 93.8% at Army Public School, Prayagraj.",
      "Captained the basketball team in Inter-IIIT tournaments in 3rd and 4th year.",
      "Vice Head of the Gaming Society: 3+ events, 100+ participants.",
    ],
    stack: [],
  },
];

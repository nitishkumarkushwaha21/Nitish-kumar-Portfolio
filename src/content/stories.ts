import type { Story } from "./schema";

/**
 * Longer answers for the /ask agent, written from data/info.md (application answers
 * and the FDE cover letter). Third person, because the agent answers a recruiter
 * asking about me. Facts only: nothing here that isn't in that file or the résumé.
 */
export const stories = [
  {
    id: "why-fde",
    title: "Why he fits a forward deployed role",
    intents: ["why-fde"],
    tags: ["forward deployed engineer", "fde", "fit", "hire", "strengths", "ownership", "ambiguous"],
    answer: [
      "He combines end-to-end engineering ownership, customer-focused problem-solving, and hands-on experience building AI-powered solutions.",
      "At Bigintsolutions he works across the whole product lifecycle: frontend, backend, testing, AI and LLM integrations, proofs of concept, and workflow automation. He independently built two company websites from scratch, both serving live users.",
      "What suits FDE work is how he handles ambiguous, real-world problems. When users got stuck in AI-chat onboarding, he went past the visible errors and correlated Datadog session replays, backend logs, and MongoDB data to find concurrency issues, inconsistent session ids, and infrastructure timeouts.",
      "He is comfortable moving from a user's problem, to the technical cause, to a fix that runs in production.",
    ],
    links: [
      { label: "AI chat onboarding", href: "/work/ai-onboarding" },
      { label: "Payments and billing", href: "/work/payments" },
      { label: "FDE résumé", href: "/resume?role=fde" },
    ],
  },
  {
    id: "best-problem",
    title: "The toughest problem he's solved",
    intents: ["strengths"],
    tags: ["cashfree", "payment gateway", "debugging", "isolate", "reproduction", "festive launch", "bug", "hardest", "toughest"],
    answer: [
      "During the festive season he had one day to integrate the Cashfree payment gateway, with INR prices in India and USD everywhere else, resolved on the server so they couldn't be changed in the browser.",
      "The code was complete, but every test payment failed. Logs on every API call, debug runs, and the docs showed no bug in the integration.",
      "To take the application out of the picture, he built a bare HTML page that called Cashfree's checkout directly across API versions, including the latest. Those payments failed too, which proved the fault was inside the gateway.",
      "He emailed Cashfree the evidence that evening. They confirmed a fix on their side the next day, and payments worked with zero code changes.",
      "His takeaway: when you can't find the bug, isolate the system boundary. A minimal reproduction outside your own stack tells you whether the problem is yours.",
    ],
    links: [{ label: "Payments and billing", href: "/work/payments" }],
  },
  {
    id: "customer-problem",
    title: "A customer problem he went deep on",
    intents: ["customer", "strengths"],
    tags: ["onboarding", "users stuck", "race condition", "concurrency", "session", "datadog", "heroku", "timeout", "404"],
    answer: [
      "Users were getting stuck creating their profiles through the AI chat: they finished the conversation, but the profile failed to generate.",
      "Using Datadog session replays, backend logs, and MongoDB, he found that concurrent requests created duplicate chat sessions. The AI data was saved against one session, while the profile API sometimes received another session id and returned a 404. Heroku's 30-second request timeout failed the slow requests too.",
      "He traced the failures back to those causes instead of treating each error separately. The fixes covered session-creation concurrency, session id consistency, recovery of AI data that was already saved, and the long-running request flow.",
      "His lesson: investigate the whole user journey across frontend, backend, database, and hosting. What looked like one error was a race condition plus an infrastructure limit.",
    ],
    links: [{ label: "AI chat onboarding", href: "/work/ai-onboarding" }],
  },
  {
    id: "how-he-works",
    title: "How he works with clients and requirements",
    intents: ["customer", "working-style"],
    tags: ["client", "customer", "requirements", "stakeholder", "integration", "deployment", "ownership", "scoping"],
    answer: [
      "He works across customer requirements, full-stack development, system integrations, applied AI, and production deployment, and he likes ambiguous problems where the real business need has to be found first.",
      "He has integrated Razorpay and Cashfree, built automated invoicing from Razorpay into Zoho Books, and built business automations with n8n and Zoho Flow.",
      "He has independently handled deployments, environment configuration, database setup, and production monitoring.",
      "With a voice food-ordering client, he evaluated transcription APIs because order phrases were being recognized incorrectly.",
    ],
    links: [
      { label: "Experience", href: "/#experience" },
      { label: "Payments and billing", href: "/work/payments" },
    ],
  },
  {
    id: "ai-work",
    title: "AI he has built and shipped",
    intents: ["ai"],
    tags: ["ai", "llm", "applied ai", "rag", "mcp", "agents", "claude", "openai", "openrouter", "gemini", "prompt", "genai"],
    answer: [
      "His applied AI work spans production fixes, client evaluations, and his own projects.",
      "In production he fixed AI-chat onboarding (session concurrency and timeouts) and built a chat-based video editing tool that cut editing time from 6–8 hours to 2–3 hours.",
      "For a client he evaluated ElevenLabs against OpenAI transcription for voice food ordering. He has built a knowledge-base email assistant using RAG, and reusable AI coding skills for Claude Code and Cursor.",
      "His own projects include Veda AI (LLM generation on a queue and worker), OpenClaw (a Telegram assistant that reaches MongoDB through MCP), and a local Telegram job filter that splits referral posts into cards. He holds Anthropic's Building with the Claude API certification.",
    ],
    links: [
      { label: "Veda AI", href: "/work/veda-ai" },
      { label: "OpenClaw", href: "/work/openclaw" },
      { label: "AI chat onboarding", href: "/work/ai-onboarding" },
      // { label: "Tools", href: "/tools" }, // Tools hidden for now
    ],
  },
] satisfies Story[];

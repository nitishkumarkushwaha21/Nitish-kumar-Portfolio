import type { Project } from "./schema";

/**
 * Real projects from data/info.md and the two résumés.
 * Architecture nodes are only the pieces those documents name.
 */
export const projects = [
  {
    slug: "payments",
    title: "Payments and billing",
    tagline: "Razorpay, Cashfree, and Zoho Books",
    summary:
      "Country-based checkout with Razorpay as the primary gateway, Cashfree as backup, server-side prices, and automated GST invoices. The website processed INR 10L+.",
    year: 2026,
    role: "Software Developer 1 · Bigintsolutions",
    featured: true,
    stack: ["Razorpay", "Cashfree", "Zoho Books", "Zoho Flow", "n8n", "Node.js"],
    tags: ["Payments", "FDE", "Product"],
    cover: { src: "/covers/payments.png", width: 1600, height: 1000, alt: "Checkout talking to the app server, Razorpay, Cashfree, and Zoho Books" },
    links: [],
    caseStudy: {
      problem:
        "The store needed INR prices in India and USD everywhere else, a second payment gateway before a festive launch, and invoices in Zoho Books. Prices had to be resolved on the server so a buyer could not change them in the browser.",
      constraints: [
        "Cashfree had to ship in one day for the festive launch.",
        "Razorpay stayed the primary gateway. Cashfree was the backup.",
        "Invoices had to cover domestic and international payments, including GST, CGST, SGST, and IGST.",
      ],
      architecture: {
        nodes: [
          { id: "client", label: "Checkout", sublabel: "web + mobile", kind: "client", col: 0, row: 1 },
          { id: "api", label: "App server", sublabel: "price from database", kind: "service", col: 1.4, row: 1 },
          { id: "razorpay", label: "Razorpay", sublabel: "primary gateway", kind: "external", col: 2.9, row: 0.15, fails: true },
          { id: "cashfree", label: "Cashfree", sublabel: "backup gateway", kind: "external", col: 2.9, row: 1.85 },
          { id: "zoho", label: "Zoho Books", sublabel: "GST invoices", kind: "external", col: 4.3, row: 0.15 },
        ],
        edges: [
          { from: "client", to: "api", label: "HTTPS" },
          { from: "api", to: "razorpay" },
          { from: "api", to: "cashfree" },
          { from: "razorpay", to: "cashfree", label: "failover", dashed: true, arc: true },
          { from: "razorpay", to: "zoho", label: "n8n · Zoho Flow" },
        ],
        request: ["client", "api", "razorpay", "cashfree", "api", "client"],
        caption: "Checkout reaches Razorpay first. That charge fails, and the same request arcs across to Cashfree.",
      },
      decision: {
        title: "A bare HTML page to get our code out of the way",
        body: "The Cashfree integration was done, and every test payment still failed. Logs, a debug run, and the docs didn't show a bug in our code. We were on Cashfree's 2023 API. I built a minimal HTML page that called Cashfree's checkout directly, across API versions including the latest. Those payments failed too, so the fault was inside the gateway. I emailed Cashfree that evening. They confirmed a fix on their side the next day. Payments worked with no application code change.",
      },
      tradeoff: {
        title: "Two gateways, shipped on the day",
        body: "Razorpay stayed primary and Cashfree shipped as the backup in a day, instead of waiting on a single vendor for the festive launch. Invoicing automation follows Razorpay into Zoho Books.",
      },
      outcome: {
        body: "INR 10L+ processed on the website. Prices are resolved on the server from the database through cart and checkout. IP-based region selects INR or USD.",
        metricIds: ["inr-volume"],
      },
      blocks: [],
    },
  },
  {
    slug: "ai-onboarding",
    title: "AI chat onboarding",
    tagline: "Profiles that failed after a finished chat",
    summary:
      "Users could finish the AI chat and still not get a profile. I traced duplicate sessions and a 30-second host timeout, then fixed session creation, id consistency, recovery of saved AI data, and the long request.",
    year: 2026,
    role: "Software Developer 1 · Bigintsolutions",
    featured: true,
    stack: ["Datadog", "MongoDB", "Node.js"],
    tags: ["Applied AI", "FDE", "Debugging"],
    cover: { src: "/covers/ai-onboarding.png", width: 1600, height: 1000, alt: "Chat client, profile API, MongoDB, and the LLM" },
    links: [],
    caseStudy: {
      problem:
        "People completed the AI onboarding chat, then profile generation failed, so they could not finish onboarding. Each error looked like a one-off 404.",
      constraints: [
        "The same user could end up with more than one chat session.",
        "AI output was saved on one session id. The profile API sometimes received another id.",
        "Heroku drops a request that runs longer than 30 seconds.",
      ],
      architecture: {
        nodes: [
          { id: "client", label: "Chat", sublabel: "onboarding", kind: "client", col: 0, row: 1 },
          { id: "api", label: "Profile API", sublabel: "session id", kind: "service", col: 1.5, row: 1 },
          { id: "mongo", label: "MongoDB", sublabel: "chat sessions", kind: "database", col: 3, row: 0.2 },
          { id: "llm", label: "LLM", sublabel: "onboarding chat", kind: "external", col: 3, row: 1.8 },
        ],
        edges: [
          { from: "client", to: "api", label: "HTTPS" },
          { from: "api", to: "mongo" },
          { from: "api", to: "llm" },
        ],
        request: ["client", "api", "mongo", "api", "client"],
        caption: "Profile generation reads the session the chat just wrote. A second session id comes back as a 404.",
      },
      decision: {
        title: "Follow the session id across the whole journey",
        body: "I lined up Datadog session replays, backend logs, and MongoDB. Concurrent requests were creating a second chat session for the same user. The model output was stored on one session, and the profile API sometimes asked for the other one. Separate from that, requests that outlived Heroku's 30-second limit failed even when the data was already saved. I then made session creation consistent, kept one session id through the journey, recovered the AI data that was already saved, and moved the long work off the request.",
      },
      tradeoff: {
        title: "Four fixes, not one patch",
        body: "The useful change was a set: stop duplicate session creation, keep the session id consistent, recover AI data that had already been saved, and stop treating a long request as a lost profile. Fixing only the 404 would have left the timeout and the race in place.",
      },
      outcome: {
        body: "Profile generation works after the chat. Session creation and the session id stay consistent, saved AI data can be recovered, and long work no longer dies on the 30-second request.",
      },
      blocks: [],
    },
  },
  {
    slug: "algonote",
    title: "AlgoNote",
    tagline: "AI DSA revision platform",
    summary:
      "A revision platform with a 3-service backend, an API gateway, and Docker Compose on AWS EC2. YouTube videos become revision sheets, and a LeetCode problem imports into a Monaco editor in one click.",
    year: 2026,
    role: "Personal project · architecture, backend, frontend",
    featured: true,
    stack: ["React", "Node.js", "Express", "PostgreSQL", "MongoDB", "Docker", "AWS EC2", "Clerk", "OpenRouter"],
    tags: ["SDE", "Microservices", "Applied AI"],
    cover: { src: "/covers/algonote.png", width: 1600, height: 1000, alt: "AlgoNote: web client, API gateway, three services, PostgreSQL, and MongoDB on EC2" },
    links: [{ kind: "live", label: "Live", href: "https://www.algonote.duckdns.org/" }],
    caseStudy: {
      problem:
        "DSA revision was split across YouTube videos and LeetCode problems. The product had to turn a video into a revision sheet and pull a LeetCode problem into an editor, without stuffing that work into one process.",
      constraints: [
        "Deploy is Docker Compose on a single AWS EC2 instance.",
        "Relational data and document data, so PostgreSQL and MongoDB both stay.",
        "One API gateway in front of the services.",
      ],
      architecture: {
        nodes: [
          { id: "client", label: "Web client", sublabel: "React", kind: "client", col: 0, row: 1 },
          { id: "gateway", label: "API Gateway", sublabel: "33 endpoints", kind: "gateway", col: 1.4, row: 1 },
          { id: "services", label: "Services", sublabel: "3 services", kind: "service", col: 2.8, row: 1 },
          { id: "postgres", label: "PostgreSQL", sublabel: "relational", kind: "database", col: 4.2, row: 0.2 },
          { id: "mongo", label: "MongoDB", sublabel: "documents", kind: "database", col: 4.2, row: 1.8 },
          { id: "llm", label: "OpenRouter", sublabel: "models", kind: "external", col: 2.8, row: 2.4 },
        ],
        edges: [
          { from: "client", to: "gateway", label: "HTTPS" },
          { from: "gateway", to: "services" },
          { from: "services", to: "postgres" },
          { from: "services", to: "mongo" },
          { from: "services", to: "llm" },
        ],
        groups: [
          { id: "compose", label: "docker compose", kind: "container", contains: ["gateway", "services", "postgres", "mongo"] },
          { id: "vm", label: "aws ec2", kind: "cloud", contains: ["compose"] },
        ],
        request: ["client", "gateway", "services", "postgres", "services", "gateway", "client"],
        caption: "The gateway fronts three services. Sheets and LeetCode imports land in the stores behind them.",
      },
      decision: {
        title: "Three services behind one gateway",
        body: "The backend is three services behind an API gateway, deployed together with Docker Compose on one EC2 box. The gateway is the only public API. The résumé records 33 REST endpoints on that surface, plus a YouTube-to-revision-sheet pipeline and a one-click LeetCode import into Monaco.",
      },
      tradeoff: {
        title: "One EC2 hosts the platform",
        body: "Compose on a single VM keeps the deploy to one command. The gateway, the three services, and both databases share that host. The résumé does not describe a multi-node cluster, so the site doesn't invent one.",
      },
      outcome: {
        body: "Live at algonote.duckdns.org. A video can become a revision sheet, and a LeetCode problem can drop into the editor in one click.",
        metricIds: ["endpoints"],
      },
      blocks: [],
    },
  },
  {
    slug: "veda-ai",
    title: "Veda AI",
    tagline: "AI question-paper generator",
    summary:
      "Teachers set question types, marks, and difficulty. A BullMQ worker generates the paper, and Socket.io reports progress while the HTTP request stays short.",
    year: 2026,
    role: "Personal project",
    featured: true,
    stack: ["Next.js", "Node.js", "Express", "MongoDB", "BullMQ", "Redis", "Socket.io", "Clerk", "OpenRouter"],
    tags: ["Applied AI", "Queues", "SDE"],
    cover: { src: "/covers/veda-ai.png", width: 1600, height: 1000, alt: "Veda AI: Next.js app, Express API, BullMQ, a worker, MongoDB, and OpenRouter" },
    links: [],
    caseStudy: {
      problem:
        "Generating an exam paper with an LLM takes longer than a normal HTTP request should stay open. The teacher still needs to choose question types, marks, and difficulty, and see that the job is moving.",
      constraints: [
        "Generation is asynchronous. The request that starts it should not wait on the model.",
        "Progress has to reach the browser while the worker runs.",
        "Papers are stored in MongoDB.",
      ],
      architecture: {
        nodes: [
          { id: "client", label: "Web app", sublabel: "Next.js", kind: "client", col: 0, row: 1 },
          { id: "api", label: "API", sublabel: "Express", kind: "service", col: 1.4, row: 1 },
          { id: "queue", label: "BullMQ", sublabel: "job queue", kind: "queue", col: 2.8, row: 0.35 },
          { id: "redis", label: "Redis", sublabel: "queue store", kind: "cache", col: 2.8, row: 1.7 },
          { id: "worker", label: "Worker", sublabel: "paper gen", kind: "worker", col: 4.2, row: 0.35 },
          { id: "mongo", label: "MongoDB", sublabel: "papers", kind: "database", col: 5.5, row: 0.35 },
          { id: "llm", label: "OpenRouter", sublabel: "LLM", kind: "external", col: 5.5, row: 1.7 },
        ],
        edges: [
          { from: "client", to: "api", label: "HTTPS" },
          { from: "api", to: "queue", label: "enqueue" },
          { from: "queue", to: "redis" },
          { from: "queue", to: "worker" },
          { from: "worker", to: "llm" },
          { from: "worker", to: "mongo" },
          { from: "worker", to: "api", label: "progress", dashed: true },
        ],
        request: ["client", "api", "queue", "worker", "llm", "worker", "mongo", "worker", "api", "client"],
        caption: "The API enqueues the paper. The worker calls the model, writes MongoDB, and the API pushes Socket.io progress back to the browser.",
      },
      decision: {
        title: "The model runs on a worker",
        body: "Paper generation is a BullMQ job on Redis, handled by a background worker. The browser hears progress over Socket.io instead of holding one long request open.",
      },
      tradeoff: {
        title: "A queue and a worker, to keep the request short",
        body: "Redis, BullMQ, and a worker are extra processes next to the Next.js app and the Express API. That is the cost of letting the teacher wait on progress instead of on a request that might be killed.",
      },
      outcome: {
        body: "A teacher configures question types, marks, and difficulty. The worker generates the paper and the UI updates while it runs.",
      },
      blocks: [],
    },
  },
  {
    slug: "openclaw",
    title: "OpenClaw",
    tagline: "Natural-language database assistant",
    summary:
      "A Telegram assistant that turns a question into MongoDB operations, through MongoDB MCP, against employee-profile data.",
    year: 2026,
    role: "Personal project",
    featured: true,
    stack: ["OpenClaw", "MongoDB", "MCP", "Telegram"],
    tags: ["Applied AI", "MCP", "Telegram"],
    cover: { src: "/covers/openclaw.png", width: 1600, height: 1000, alt: "Telegram to OpenClaw to MongoDB MCP to MongoDB" },
    links: [],
    caseStudy: {
      problem:
        "Looking up employee-profile data meant writing the query. The useful interface was a Telegram message in plain language.",
      constraints: [
        "The assistant runs in Telegram.",
        "The data is in MongoDB.",
        "Database access goes through MongoDB MCP, not a pile of one-off endpoints.",
      ],
      architecture: {
        nodes: [
          { id: "telegram", label: "Telegram", sublabel: "question", kind: "client", col: 0, row: 1 },
          { id: "claw", label: "OpenClaw", sublabel: "assistant", kind: "service", col: 1.5, row: 1 },
          { id: "mcp", label: "MongoDB MCP", sublabel: "tools", kind: "gateway", col: 3, row: 1 },
          { id: "mongo", label: "MongoDB", sublabel: "profiles", kind: "database", col: 4.5, row: 1 },
        ],
        edges: [
          { from: "telegram", to: "claw" },
          { from: "claw", to: "mcp" },
          { from: "mcp", to: "mongo" },
        ],
        request: ["telegram", "claw", "mcp", "mongo", "mcp", "claw", "telegram"],
        caption: "A Telegram question becomes a MongoDB operation through MCP, and the answer comes back the same way.",
      },
      decision: {
        title: "MCP is the database API",
        body: "OpenClaw answers in Telegram by calling MongoDB MCP tools. The model does not get a raw connection string and a blank query box. It gets the operations the MCP server exposes, aimed at employee-profile data.",
      },
      tradeoff: {
        title: "Only the tools that were exposed",
        body: "The assistant can retrieve what those MCP tools allow. That keeps it on the profile data instead of turning into a general database console.",
      },
      outcome: {
        body: "A natural-language question in Telegram comes back as the matching employee-profile information.",
      },
      blocks: [],
    },
  },
  {
    slug: "job-search",
    title: "Job search automation",
    tagline: "Telegram posts, filtered and filed",
    summary:
      "A self-hosted n8n workflow that filters job posts by experience, location, and salary, and files them somewhere you can search.",
    year: 2026,
    role: "Personal project",
    featured: true,
    stack: ["n8n", "Docker", "Gemini", "Google Sheets", "Telegram"],
    tags: ["Automation", "n8n", "Product"],
    cover: { src: "/covers/job-search.png", width: 1600, height: 1000, alt: "Telegram posts into n8n, Gemini, and Google Sheets" },
    links: [],
    caseStudy: {
      problem:
        "Job posts arrived in Telegram and had to be read, judged against experience, location, and salary, and then tracked by hand.",
      constraints: [
        "The workflow is self-hosted with Docker, not a hosted automation account.",
        "Posts are filtered on experience, location, and salary.",
        "The result has to be searchable after the filter, not another unread chat.",
      ],
      architecture: {
        nodes: [
          { id: "telegram", label: "Telegram", sublabel: "job posts", kind: "client", col: 0, row: 1 },
          { id: "n8n", label: "n8n", sublabel: "self-hosted", kind: "service", col: 1.6, row: 1 },
          { id: "gemini", label: "Gemini", sublabel: "filter", kind: "external", col: 3.1, row: 0.2 },
          { id: "sheets", label: "Sheets", sublabel: "searchable", kind: "external", col: 3.1, row: 1.8 },
        ],
        edges: [
          { from: "telegram", to: "n8n" },
          { from: "n8n", to: "gemini" },
          { from: "n8n", to: "sheets" },
        ],
        groups: [{ id: "host", label: "docker", kind: "container", contains: ["n8n"] }],
        request: ["telegram", "n8n", "gemini", "n8n", "sheets", "n8n", "telegram"],
        caption: "A Telegram post enters n8n, Gemini helps filter it, and the keepers land in a sheet you can search.",
      },
      decision: {
        title: "Filter in a workflow, not in the chat",
        body: "n8n pulls the posts, uses Gemini as part of the filter, and writes the ones that match experience, location, and salary into Google Sheets. Docker keeps that workflow on a machine I run.",
      },
      tradeoff: {
        title: "The filter only knows what the post says",
        body: "Experience, location, and salary have to be readable in the post. A workflow cannot invent a salary the message never included.",
      },
      outcome: {
        body: "Sorting a batch of posts went from about 3–4 hours to about 30 minutes. The posts that pass the filter sit in a searchable sheet instead of a Telegram scroll.",
      },
      blocks: [],
    },
  },
] satisfies Project[];

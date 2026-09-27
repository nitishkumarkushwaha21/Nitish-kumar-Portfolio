import type { Project } from "./schema";

/**
 * SAMPLE CONTENT. One object per project — cards, `/work/[slug]`, the command
 * palette, the terminal (`ls projects`, `cat <slug>`), the sitemap and the OG
 * image all derive from this array.
 *
 * Diagram grid: `col`/`row` are grid units (≈220×100px each); fractions are fine.
 * `request` lists the node ids a single request visits, including the way back.
 */
export const projects = [
  {
    slug: "atlas",
    title: "Atlas",
    tagline: "Microservices learning platform",
    summary:
      "A revision platform split into three services behind a gateway, with polyglot storage and a one-command deploy.",
    year: 2025,
    role: "Solo · architecture, backend, frontend",
    featured: true,
    stack: ["React", "Node.js", "Express", "PostgreSQL", "MongoDB", "Docker", "AWS EC2"],
    tags: ["Microservices", "API Gateway", "Docker"],
    cover: { src: "/covers/atlas.png", width: 1600, height: 1000, alt: "Atlas service topology: gateway, three services, two databases" },
    links: [
      { kind: "live", label: "Live demo", href: "https://example.com/atlas" },
      { kind: "source", label: "Source", href: "https://github.com/your-github/atlas" },
    ],
    caseStudy: {
      problem:
        "Notes, content ingestion and user data had wildly different load and storage shapes, but lived in one Express app — a slow ingestion job could stall note saves for everyone.",
      constraints: [
        "One small VM budget — no managed Kubernetes, no managed databases.",
        "Solo developer: deploys had to be one command and rollbacks trivial.",
        "Relational user/billing data alongside schemaless, nested revision sheets.",
      ],
      architecture: {
        nodes: [
          { id: "client", label: "Web client", sublabel: "React SPA", kind: "client", col: 0, row: 1.25 },
          { id: "gateway", label: "API Gateway", sublabel: "auth · routing", kind: "gateway", col: 1.3, row: 1.25 },
          { id: "notes", label: "notes-svc", sublabel: "Express", kind: "service", col: 2.6, row: 0.25 },
          { id: "content", label: "content-svc", sublabel: "ingestion", kind: "service", col: 2.6, row: 1.25 },
          { id: "users", label: "user-svc", sublabel: "profiles · billing", kind: "service", col: 2.6, row: 2.25 },
          { id: "postgres", label: "PostgreSQL", sublabel: "relational", kind: "database", col: 3.9, row: 0.75 },
          { id: "mongo", label: "MongoDB", sublabel: "documents", kind: "database", col: 3.9, row: 1.95 },
        ],
        edges: [
          { from: "client", to: "gateway", label: "HTTPS" },
          { from: "gateway", to: "notes" },
          { from: "gateway", to: "content" },
          { from: "gateway", to: "users" },
          { from: "notes", to: "postgres" },
          { from: "users", to: "postgres" },
          { from: "content", to: "mongo" },
          { from: "notes", to: "mongo", dashed: true },
        ],
        groups: [
          { id: "compose", label: "docker compose · 6 containers", kind: "container", contains: ["gateway", "notes", "content", "users", "postgres", "mongo"] },
          { id: "vm", label: "cloud vm", kind: "cloud", contains: ["compose"] },
        ],
        request: ["client", "gateway", "notes", "postgres", "notes", "gateway", "client"],
        caption: "One request: the gateway authenticates once, then routes to the owning service.",
      },
      decision: {
        title: "A gateway that owns auth, so services don't",
        body: "Services trust a signed identity header set by the gateway and never see raw tokens. Auth logic lives in exactly one place, and a service can be rewritten without touching security code.",
      },
      tradeoff: {
        title: "Accepted: one VM is one failure domain",
        body: "Six containers on one host means a host outage takes everything down. At this scale a documented restore beat the cost and operational load of a multi-node setup — and Compose keeps the move to one later cheap.",
      },
      outcome: {
        body: "Ingestion spikes no longer affect note saves, and a deploy is `docker compose up -d` behind a health check.",
        metricIds: ["api-endpoints", "containers"],
      },
      blocks: [
        {
          type: "code-playground",
          placement: "decision",
          title: "Try the gateway's rate limiter",
          description: "The token bucket in front of every route. Edit it and run it — the code executes in a sandboxed Web Worker.",
          language: "javascript",
          code: `// Token-bucket limiter, as used at the gateway.
// Edit anything, then Run (⌘/Ctrl + Enter).
function createBucket({ capacity, refillPerSec }) {
  let tokens = capacity;
  let last = 0;
  return function take(nowMs) {
    tokens = Math.min(capacity, tokens + ((nowMs - last) / 1000) * refillPerSec);
    last = nowMs;
    if (tokens >= 1) {
      tokens -= 1;
      return true;
    }
    return false;
  };
}

const take = createBucket({ capacity: 5, refillPerSec: 2 });
const log = [];
for (let t = 0; t <= 3000; t += 150) log.push(take(t) ? "✓" : "✗");

console.log(log.join(" "));
console.log(\`\${log.filter((r) => r === "✓").length}/\${log.length} requests admitted\`);
`,
        },
      ],
    },
  },
  {
    slug: "conveyor",
    title: "Conveyor",
    tagline: "Async AI job pipeline",
    summary:
      "Teachers configure an exam; a queue-backed LLM pipeline generates it while progress streams to the browser in real time.",
    year: 2025,
    role: "Solo · full-stack",
    featured: true,
    stack: ["Next.js", "Node.js", "BullMQ", "Redis", "Socket.io", "MongoDB"],
    tags: ["Queues", "WebSockets", "LLM"],
    cover: { src: "/covers/conveyor.png", width: 1600, height: 1000, alt: "Conveyor pipeline: API, Redis queue, worker, LLM provider" },
    links: [
      { kind: "live", label: "Live demo", href: "https://example.com/conveyor" },
      { kind: "source", label: "Source", href: "https://github.com/your-github/conveyor" },
    ],
    caseStudy: {
      problem:
        "Generating a structured paper takes 20–60s of LLM calls. Doing it inside the HTTP request hit platform timeouts and left users staring at a spinner with no idea if anything was happening.",
      constraints: [
        "Serverless frontend with a hard request timeout.",
        "LLM provider rate limits and occasional 5xx responses.",
        "Output must validate against a schema before it reaches a teacher.",
      ],
      architecture: {
        nodes: [
          { id: "client", label: "Next.js app", sublabel: "browser", kind: "client", col: 0, row: 1 },
          { id: "api", label: "API", sublabel: "Express + Socket.io", kind: "service", col: 1.3, row: 1 },
          { id: "queue", label: "Redis", sublabel: "BullMQ queue", kind: "queue", col: 2.6, row: 0 },
          { id: "worker", label: "worker", sublabel: "concurrency 4", kind: "worker", col: 3.9, row: 1 },
          { id: "llm", label: "LLM provider", sublabel: "structured output", kind: "external", col: 5.2, row: 1 },
          { id: "mongo", label: "MongoDB", sublabel: "papers · jobs", kind: "database", col: 2.6, row: 2 },
        ],
        edges: [
          { from: "client", to: "api", label: "POST /jobs" },
          { from: "api", to: "queue", label: "enqueue" },
          { from: "queue", to: "worker" },
          { from: "worker", to: "llm" },
          { from: "worker", to: "mongo" },
          { from: "worker", to: "api", label: "progress", dashed: true },
          { from: "api", to: "mongo" },
        ],
        groups: [{ id: "backend", label: "backend · compose", kind: "container", contains: ["api", "queue", "worker", "mongo"] }],
        request: ["client", "api", "queue", "worker", "llm", "worker", "api", "client"],
        caption: "The request returns immediately with a job id; results arrive over the socket.",
      },
      decision: {
        title: "Return a job id in 50ms, stream everything else",
        body: "The API only validates and enqueues. A worker owns the slow part, retries with backoff, and publishes progress events the API relays over Socket.io to the one room subscribed to that job.",
      },
      tradeoff: {
        title: "Accepted: Redis becomes critical infrastructure",
        body: "Queue state lives in Redis, so it's now something to persist, monitor and back up. In exchange the web tier stays stateless and timeouts disappear from the failure modes.",
      },
      outcome: {
        body: "No request-timeout failures since the switch; transient LLM errors are absorbed by retries instead of surfacing to users.",
        metricIds: ["jobs-processed", "job-success"],
      },
      blocks: [
        {
          type: "flow",
          placement: "architecture",
          flow: {
            title: "Job lifecycle",
            description: "The same states the client receives over the socket.",
            live: true,
            liveLabel: "socket.io",
            stages: [
              { id: "queued", label: "queued", detail: "job added" },
              { id: "processing", label: "processing", detail: "worker picked up" },
              [
                { id: "completed", label: "completed", detail: "schema-valid", tone: "ok", weight: 3 },
                { id: "failed", label: "failed", detail: "retries exhausted", tone: "error", weight: 1 },
              ],
            ],
          },
        },
      ],
    },
  },
  {
    slug: "ledger",
    title: "Ledger",
    tagline: "Payments & invoicing automation",
    summary:
      "Two payment gateways across web and mobile, with idempotent webhooks that raise exactly one invoice per successful charge.",
    year: 2025,
    role: "Owner · payments integration",
    featured: true,
    stack: ["Node.js", "PostgreSQL", "Payment gateways", "Accounting API", "Datadog"],
    tags: ["Payments", "Idempotency", "Observability"],
    cover: { src: "/covers/ledger.png", width: 1600, height: 1000, alt: "Ledger flow: app, gateway, webhook handler, database, accounting API" },
    links: [{ kind: "writeup", label: "Write-up", href: "https://example.com/ledger" }],
    caseStudy: {
      problem:
        "Finance raised invoices by hand from a gateway export. It was slow, and gateways retry webhooks — so any automation risked double-invoicing a customer.",
      constraints: [
        "Webhooks arrive at-least-once, out of order, and occasionally concurrently.",
        "Two gateways with different payload shapes and signing schemes.",
        "Zero tolerance for a charge without an invoice or an invoice without a charge.",
      ],
      architecture: {
        nodes: [
          { id: "app", label: "App", sublabel: "web · iOS · Android", kind: "client", col: 0, row: 1 },
          { id: "orders", label: "orders-api", sublabel: "creates intents", kind: "service", col: 1.3, row: 1 },
          { id: "pgw", label: "Payment gateway", sublabel: "external", kind: "external", col: 2.6, row: 0 },
          { id: "webhooks", label: "webhook-handler", sublabel: "verify · dedupe", kind: "service", col: 3.9, row: 1 },
          { id: "db", label: "PostgreSQL", sublabel: "payments · invoices", kind: "database", col: 2.6, row: 2 },
          { id: "accounting", label: "Accounting API", sublabel: "invoices", kind: "external", col: 5.2, row: 1 },
        ],
        edges: [
          { from: "app", to: "orders" },
          { from: "orders", to: "pgw", label: "create order" },
          { from: "pgw", to: "webhooks", label: "webhook" },
          { from: "webhooks", to: "db", label: "FOR UPDATE" },
          { from: "orders", to: "db" },
          { from: "webhooks", to: "accounting", label: "raise invoice" },
        ],
        groups: [{ id: "platform", label: "platform", kind: "boundary", contains: ["orders", "webhooks", "db"] }],
        request: ["app", "orders", "pgw", "webhooks", "db", "webhooks", "accounting"],
        caption: "The webhook, not the client redirect, is the source of truth for a payment.",
      },
      decision: {
        title: "Idempotency in the database, not in application memory",
        body: "The handler verifies the signature, then takes a row lock on the payment inside a transaction. Only the transaction that flips the status from pending to captured raises the invoice; every retry after that is a no-op.",
      },
      tradeoff: {
        title: "Accepted: invoicing is eventually consistent",
        body: "The invoice is raised after the webhook, not at checkout, so there's a short window where a paid order has no invoice yet. A reconciliation job alerts if that window ever exceeds five minutes.",
      },
      outcome: {
        body: "Manual invoicing removed from the finance loop entirely, with zero failed or duplicate captures in the launch month.",
      },
      blocks: [
        {
          type: "flow",
          placement: "decision",
          flow: {
            title: "Webhook handling",
            live: true,
            liveLabel: "webhooks",
            stages: [
              { id: "webhook", label: "webhook in", detail: "at-least-once" },
              { id: "verify", label: "signature verify", detail: "HMAC" },
              { id: "lock", label: "txn lock", detail: "FOR UPDATE" },
              [
                { id: "invoice", label: "invoice raised", detail: "first delivery", tone: "ok", weight: 3 },
                { id: "noop", label: "no-op", detail: "duplicate retry", tone: "neutral", weight: 1 },
              ],
            ],
          },
        },
        {
          type: "metrics",
          placement: "outcome",
          title: "Launch month",
          metricIds: ["payment-volume", "transactions", "payment-errors", "webhook-p95"],
        },
      ],
    },
  },
] satisfies Project[];

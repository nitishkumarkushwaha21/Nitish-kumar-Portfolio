/**
 * Geometry of the /ask pipeline diagram. A fixed, compact layout (not lib/diagram's
 * grid) so it stays readable in a side column:
 *
 *   Parse → Search ─┬→ Projects   ─┐
 *                   ├→ Experience ─┤
 *                   ├→ Skills     ─┼→ Rank → Answer
 *                   ├→ Stories    ─┤
 *                   └→ Profile    ─┘
 *
 * The question itself is shown in the chat, so it has no box here: every pixel goes
 * to node text, which has to stay legible when the SVG is scaled into a column.
 */
import { SOURCES, type Source } from "./corpus";

export type FlowNodeId = "parse" | "index" | Source | "rank" | "answer";

export type FlowNode = { id: FlowNodeId; label: string; sublabel: string; x: number; y: number; w: number; h: number; cx: number; cy: number };
export type FlowEdge = { key: string; from: FlowNodeId; to: FlowNodeId; d: string };

export const FLOW_WIDTH = 772;
export const FLOW_HEIGHT = 312;

const W = 124;
const H = 50;
const COLS = { parse: 4, index: 152, sources: 324, rank: 496, answer: 644 };
const MID = FLOW_HEIGHT / 2;
const SOURCE_GAP = 62;

/** Sublabels stay at 11 characters or fewer: 15-unit mono must fit a 124-unit node. */
const SUB: Record<FlowNodeId, [string, string]> = {
  parse: ["Parse", "query terms"],
  index: ["Search", "BM25 index"],
  projects: ["Projects", "write-ups"],
  experience: ["Experience", "roles"],
  skills: ["Skills", "stack"],
  stories: ["Stories", "his words"],
  profile: ["Profile", "contact"],
  rank: ["Rank", "threshold"],
  answer: ["Answer", "+ sources"],
};

function node(id: FlowNodeId, x: number, cy: number): FlowNode {
  const [label, sublabel] = SUB[id];
  return { id, label, sublabel, x, y: cy - H / 2, w: W, h: H, cx: x + W / 2, cy };
}

export const FLOW_NODES: FlowNode[] = [
  node("parse", COLS.parse, MID),
  node("index", COLS.index, MID),
  ...SOURCES.map((s, i) => node(s, COLS.sources, MID + (i - (SOURCES.length - 1) / 2) * SOURCE_GAP)),
  node("rank", COLS.rank, MID),
  node("answer", COLS.answer, MID),
];

const byId = new Map(FLOW_NODES.map((n) => [n.id, n]));

/** A horizontal S-curve from the right edge of `a` to the left edge of `b`. */
function curve(a: FlowNode, b: FlowNode) {
  const x1 = a.x + a.w;
  const x2 = b.x;
  const dx = (x2 - x1) / 2;
  return `M${x1} ${a.cy} C${x1 + dx} ${a.cy} ${x2 - dx} ${b.cy} ${x2} ${b.cy}`;
}

function edge(from: FlowNodeId, to: FlowNodeId): FlowEdge {
  return { key: `${from}-${to}`, from, to, d: curve(byId.get(from)!, byId.get(to)!) };
}

export const FLOW_EDGES: FlowEdge[] = [
  edge("parse", "index"),
  ...SOURCES.map((s) => edge("index", s)),
  ...SOURCES.map((s) => edge(s, "rank")),
  edge("rank", "answer"),
];

export const flowEdge = (from: FlowNodeId, to: FlowNodeId) => FLOW_EDGES.find((e) => e.from === from && e.to === to)!;

/**
 * Playback phases. Each phase sends packets along its edges in parallel; the trace
 * step with the same index appears in the log when its phase starts.
 */
export type Phase = { edges: FlowEdge[]; tone: "ok" | "warn"; /** Nodes lit without a packet. */ nodes?: FlowNodeId[] };

export function phasesFor(sources: readonly Source[], notOnRecord: boolean): Phase[] {
  const lit: Source[] = notOnRecord || sources.length === 0 ? ["profile"] : [...sources];
  const tone = notOnRecord ? "warn" : "ok";
  return [
    { edges: [], nodes: ["parse"], tone: "ok" },
    { edges: [flowEdge("parse", "index")], tone: "ok" },
    { edges: lit.map((s) => flowEdge("index", s)), tone },
    { edges: lit.map((s) => flowEdge(s, "rank")), tone },
    { edges: [flowEdge("rank", "answer")], tone },
  ];
}

/**
 * Pure layout for <SystemDiagram>: grid positions in, SVG geometry out.
 * No DOM, no React — so it runs identically on the server (SSR, OG images,
 * the cover generator script) and the client, and SSR markup matches hydration.
 */
import type { Diagram, DiagramNode } from "@/content/schema";

export const CELL_W = 222;
export const CELL_H = 104;
/** Row pitch when transposed (portrait): nodes stack vertically, so rows need more air. */
const CELL_H_TRANSPOSED = 116;
export const NODE_W = 172;
export const NODE_H = 58;
const GROUP_PAD = 22;
const GROUP_LABEL = 22;
const MARGIN = 12;

type Pt = { x: number; y: number };
type Cubic = [Pt, Pt, Pt, Pt];

export type LaidOutNode = DiagramNode & { x: number; y: number; w: number; h: number; cx: number; cy: number };
export type LaidOutEdge = {
  key: string;
  from: string;
  to: string;
  d: string;
  label?: string;
  labelAt: Pt;
  dashed: boolean;
  /** The packet swings out on this hop instead of following a flat connector. */
  arc: boolean;
  length: number;
};
export type LaidOutGroup = {
  id: string;
  label: string;
  kind: "container" | "cloud" | "boundary";
  x: number;
  y: number;
  w: number;
  h: number;
  depth: number;
};
export type Stop = { nodeId: string; at: number };
export type DiagramLayout = {
  width: number;
  height: number;
  nodes: LaidOutNode[];
  edges: LaidOutEdge[];
  groups: LaidOutGroup[];
  request: { d: string; length: number; stops: Stop[] };
};

const r = (n: number) => Math.round(n * 10) / 10;

function bezierPoint([p0, p1, p2, p3]: Cubic, t: number): Pt {
  const u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  return { x: a * p0.x + b * p1.x + c * p2.x + d * p3.x, y: a * p0.y + b * p1.y + c * p2.y + d * p3.y };
}

function bezierLength(c: Cubic, samples = 32): number {
  let len = 0;
  let prev = c[0];
  for (let i = 1; i <= samples; i++) {
    const p = bezierPoint(c, i / samples);
    len += Math.hypot(p.x - prev.x, p.y - prev.y);
    prev = p;
  }
  return len;
}

const dist = (a: Pt, b: Pt) => Math.hypot(b.x - a.x, b.y - a.y);

/** Port-to-port cubic between two nodes; horizontal tangents unless the nodes are stacked. */
function connect(a: LaidOutNode, b: LaidOutNode, arc = false): Cubic {
  const dx = b.cx - a.cx;
  const dy = b.cy - a.cy;
  let p0: Pt;
  let p3: Pt;
  if (Math.abs(dx) >= NODE_W * 0.75) {
    const s = Math.sign(dx);
    p0 = { x: a.cx + (s * a.w) / 2, y: a.cy };
    p3 = { x: b.cx - (s * b.w) / 2, y: b.cy };
    if (!arc) {
      const k = Math.abs(p3.x - p0.x) / 2;
      return [p0, { x: p0.x + s * k, y: p0.y }, { x: p3.x - s * k, y: p3.y }, p3];
    }
  } else {
    const s = Math.sign(dy) || 1;
    p0 = { x: a.cx, y: a.cy + (s * a.h) / 2 };
    p3 = { x: b.cx, y: b.cy - (s * b.h) / 2 };
    if (!arc) {
      const k = Math.abs(p3.y - p0.y) / 2;
      return [p0, { x: p0.x, y: p0.y + s * k }, { x: p3.x, y: p3.y - s * k }, p3];
    }
  }
  // One bowed cubic: the packet swings off the straight line, then lands.
  const chordX = p3.x - p0.x;
  const chordY = p3.y - p0.y;
  const len = Math.hypot(chordX, chordY) || 1;
  const bulge = Math.min(150, Math.max(78, len * 0.9));
  let ox = (-chordY / len) * bulge;
  let oy = (chordX / len) * bulge;
  // Vertical hops bow to the right, horizontal hops bow upward, so the swing reads as an arc.
  if (Math.abs(chordY) >= Math.abs(chordX) ? ox < 0 : oy > 0) {
    ox = -ox;
    oy = -oy;
  }
  const mx = (p0.x + p3.x) / 2 + ox;
  const my = (p0.y + p3.y) / 2 + oy;
  return [p0, { x: mx, y: my }, { x: mx, y: my }, p3];
}

const cubicD = ([, c1, c2, p3]: Cubic) => `C${r(c1.x)} ${r(c1.y)} ${r(c2.x)} ${r(c2.y)} ${r(p3.x)} ${r(p3.y)}`;
const reverse = ([a, b, c, d]: Cubic): Cubic => [d, c, b, a];

export type LayoutOptions = {
  /** Swap columns and rows — turns a left→right flow into top→bottom for portrait screens. */
  transpose?: boolean;
};

export function layoutDiagram(diagram: Diagram, { transpose = false }: LayoutOptions = {}): DiagramLayout {
  // 1. Nodes on the grid (centres), before normalising to a 0,0 origin.
  const raw = diagram.nodes.map((n) => {
    const cx = transpose ? n.row * CELL_W * 0.95 : n.col * CELL_W;
    const cy = transpose ? n.col * CELL_H_TRANSPOSED : n.row * CELL_H;
    return { ...n, cx, cy, x: cx - NODE_W / 2, y: cy - NODE_H / 2, w: NODE_W, h: NODE_H };
  });
  const byId = new Map(raw.map((n) => [n.id, n]));

  // 2. Group bounds, recursively (a group may contain nodes and other groups).
  const groupDefs = new Map((diagram.groups ?? []).map((g) => [g.id, g]));
  const groupBox = new Map<string, { x: number; y: number; w: number; h: number; depth: number }>();
  const measure = (id: string, seen: Set<string>): { x: number; y: number; w: number; h: number; depth: number } => {
    const cached = groupBox.get(id);
    if (cached) return cached;
    const g = groupDefs.get(id);
    if (!g || seen.has(id)) throw new Error(`Diagram group cycle or unknown group at "${id}"`);
    seen.add(id);
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity, depth = 0;
    for (const member of g.contains) {
      const n = byId.get(member);
      const box = n ?? measure(member, seen);
      if (!n) depth = Math.max(depth, (box as { depth: number }).depth + 1);
      minX = Math.min(minX, box.x);
      minY = Math.min(minY, box.y);
      maxX = Math.max(maxX, box.x + box.w);
      maxY = Math.max(maxY, box.y + box.h);
    }
    const box = {
      x: minX - GROUP_PAD,
      y: minY - GROUP_PAD - GROUP_LABEL,
      w: maxX - minX + GROUP_PAD * 2,
      h: maxY - minY + GROUP_PAD * 2 + GROUP_LABEL,
      depth,
    };
    groupBox.set(id, box);
    return box;
  };
  for (const id of groupDefs.keys()) measure(id, new Set());

  // 3. Normalise so the drawing starts at (MARGIN, MARGIN). CSS offset-path
  //    coordinates are relative to the SVG origin, so a zero-origin viewBox keeps them aligned.
  const boxes = [...raw, ...groupBox.values()];
  const minX = Math.min(...boxes.map((b) => b.x)) - MARGIN;
  const minY = Math.min(...boxes.map((b) => b.y)) - MARGIN;
  const maxX = Math.max(...boxes.map((b) => b.x + b.w)) + MARGIN;
  const maxY = Math.max(...boxes.map((b) => b.y + b.h)) + MARGIN;

  const nodes: LaidOutNode[] = raw.map((n) => ({
    ...n,
    x: n.x - minX,
    y: n.y - minY,
    cx: n.cx - minX,
    cy: n.cy - minY,
  }));
  const nodeById = new Map(nodes.map((n) => [n.id, n]));
  const node = (id: string) => {
    const n = nodeById.get(id);
    if (!n) throw new Error(`Diagram references unknown node "${id}"`);
    return n;
  };

  const groups: LaidOutGroup[] = [...groupBox.entries()]
    .map(([id, b]) => {
      const g = groupDefs.get(id)!;
      return { id, label: g.label, kind: g.kind, x: b.x - minX, y: b.y - minY, w: b.w, h: b.h, depth: b.depth };
    })
    .sort((a, b) => b.depth - a.depth); // outermost first → painted underneath

  // 4. Edges.
  const curves = new Map<string, Cubic>();
  const edges: LaidOutEdge[] = diagram.edges.map((e) => {
    const c = connect(node(e.from), node(e.to), e.arc);
    curves.set(`${e.from}->${e.to}`, c);
    return {
      key: `${e.from}->${e.to}`,
      from: e.from,
      to: e.to,
      d: `M${r(c[0].x)} ${r(c[0].y)} ${cubicD(c)}`,
      label: e.label,
      labelAt: bezierPoint(c, 0.5),
      dashed: Boolean(e.dashed),
      arc: Boolean(e.arc),
      length: bezierLength(c),
    };
  });

  // 5. The request path: one continuous path through every hop, passing through
  //    node centres so the packet visibly "enters" each node. Stops record where.
  const first = node(diagram.request[0]!);
  let d = `M${r(first.cx)} ${r(first.cy)}`;
  let cursor: Pt = { x: first.cx, y: first.cy };
  let length = 0;
  const stops: Stop[] = [{ nodeId: first.id, at: 0 }];

  for (let i = 1; i < diagram.request.length; i++) {
    const a = diagram.request[i - 1]!;
    const b = diagram.request[i]!;
    const fwd = curves.get(`${a}->${b}`);
    const back = curves.get(`${b}->${a}`);
    const c = fwd ?? (back ? reverse(back) : undefined);
    if (!c) throw new Error(`Diagram request hop "${a}" → "${b}" has no edge`);
    const target = node(b);

    d += ` L${r(c[0].x)} ${r(c[0].y)} ${cubicD(c)} L${r(target.cx)} ${r(target.cy)}`;
    length += dist(cursor, c[0]) + bezierLength(c) + dist(c[3], { x: target.cx, y: target.cy });
    cursor = { x: target.cx, y: target.cy };
    stops.push({ nodeId: b, at: length });
  }

  return {
    width: r(maxX - minX),
    height: r(maxY - minY),
    nodes,
    edges,
    groups,
    request: { d, length, stops: stops.map((s) => ({ ...s, at: length ? s.at / length : 0 })) },
  };
}

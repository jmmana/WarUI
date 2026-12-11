import { DIAGRAM_GROUP_HEADER, DIAGRAM_GROUP_PADDING } from './groups.js';
import { layoutDiagram, type DiagramLayoutOptions } from './layout.js';
import type { DiagramConnector, DiagramNode, DiagramPoint } from './model.js';

export interface DiagramNestedLayoutResult {
  positions: Map<string, DiagramPoint>;
  /** Fitted size of every group. */
  sizes: Map<string, { width: number; height: number }>;
}

/**
 * Lays out the children of each group with that group's own options (`groupOptions[groupId]`),
 * fits the group around them and then lays out the top level with `options`.
 * Positions are absolute model coordinates.
 */
export function diagramNestedLayout(
  nodes: readonly DiagramNode[],
  connectors: readonly DiagramConnector[],
  options: DiagramLayoutOptions = {},
  groupOptions: Readonly<Record<string, DiagramLayoutOptions>> = {},
  padding = DIAGRAM_GROUP_PADDING,
): DiagramNestedLayoutResult {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const childrenOf = (id: string | undefined) => nodes.filter((n) => (n.parentId && byId.has(n.parentId) ? n.parentId : undefined) === id);
  const local = new Map<string, DiagramPoint>(); // position relative to the parent
  const sizes = new Map<string, { width: number; height: number }>();
  const sizeOf = (n: DiagramNode) => sizes.get(n.id) ?? { width: n.width, height: n.height };
  const fit = (groupId: string): void => {
    const kids = childrenOf(groupId);
    for (const k of kids) if (childrenOf(k.id).length) fit(k.id);
    const sized = kids.map((k) => ({ ...k, ...sizeOf(k) }));
    const inner = layoutDiagram(sized, connectors, groupOptions[groupId] ?? { type: 'grid' });
    let w = 0, h = 0;
    for (const k of sized) {
      const p = inner.get(k.id)!;
      local.set(k.id, { x: p.x + padding, y: p.y + padding + DIAGRAM_GROUP_HEADER });
      w = Math.max(w, p.x + k.width);
      h = Math.max(h, p.y + k.height);
    }
    sizes.set(groupId, { width: w + padding * 2, height: h + padding * 2 + DIAGRAM_GROUP_HEADER });
  };
  const top = childrenOf(undefined);
  for (const n of top) if (childrenOf(n.id).length) fit(n.id);
  const topSized = top.map((n) => ({ ...n, ...sizeOf(n) }));
  const topPos = layoutDiagram(topSized, connectors.filter((c) => top.some((n) => n.id === c.source.nodeId) && top.some((n) => n.id === c.target.nodeId)), options);
  const positions = new Map<string, DiagramPoint>();
  const place = (id: string, origin: DiagramPoint): void => {
    positions.set(id, origin);
    for (const k of childrenOf(id)) {
      const l = local.get(k.id)!;
      place(k.id, { x: origin.x + l.x, y: origin.y + l.y });
    }
  };
  for (const n of top) place(n.id, topPos.get(n.id)!);
  return { positions, sizes };
}

/** Node ids reachable from `rootId` along connectors, excluding the root. */
function descendants(connectors: readonly DiagramConnector[], rootId: string): Set<string> {
  const seen = new Set<string>();
  const stack = [rootId];
  while (stack.length) {
    const id = stack.pop()!;
    for (const c of connectors) if (c.source.nodeId === id && c.target.nodeId !== rootId && !seen.has(c.target.nodeId)) { seen.add(c.target.nodeId); stack.push(c.target.nodeId); }
  }
  return seen;
}

/**
 * Lays out the subtree below each root in `subtreeLayouts` with its own options (for example a grid),
 * treats that block as part of the root for the parent layout, then places the block under the root.
 */
export function diagramSubtreeLayout(
  nodes: readonly DiagramNode[],
  connectors: readonly DiagramConnector[],
  options: DiagramLayoutOptions,
  subtreeLayouts: Readonly<Record<string, DiagramLayoutOptions>>,
  gap = 24,
): Map<string, DiagramPoint> {
  const blocks = new Map<string, { ids: string[]; pos: Map<string, DiagramPoint>; width: number; height: number }>();
  const hidden = new Set<string>();
  for (const [root, sub] of Object.entries(subtreeLayouts)) {
    const ids = [...descendants(connectors, root)].filter((id) => !hidden.has(id));
    if (!ids.length) continue;
    const members = nodes.filter((n) => ids.includes(n.id));
    const pos = layoutDiagram(members, connectors, sub);
    let width = 0, height = 0;
    for (const m of members) { const p = pos.get(m.id)!; width = Math.max(width, p.x + m.width); height = Math.max(height, p.y + m.height); }
    blocks.set(root, { ids, pos, width, height });
    for (const id of ids) hidden.add(id);
  }
  const main = nodes.filter((n) => !hidden.has(n.id)).map((n) => {
    const b = blocks.get(n.id);
    return b ? { ...n, width: Math.max(n.width, b.width), height: n.height + gap + b.height } : n;
  });
  const top = layoutDiagram(main, connectors.filter((c) => !hidden.has(c.source.nodeId) && !hidden.has(c.target.nodeId)), options);
  const out = new Map<string, DiagramPoint>();
  for (const n of main) {
    const p = top.get(n.id)!;
    const orig = nodes.find((x) => x.id === n.id)!;
    const b = blocks.get(n.id);
    if (!b) { out.set(n.id, p); continue; }
    out.set(n.id, { x: p.x + (n.width - orig.width) / 2, y: p.y });
    for (const id of b.ids) {
      const q = b.pos.get(id)!;
      out.set(id, { x: p.x + (n.width - b.width) / 2 + q.x, y: p.y + orig.height + gap + q.y });
    }
  }
  return out;
}

export interface DiagramLayoutRequest {
  nodes: DiagramNode[];
  connectors: DiagramConnector[];
  options?: DiagramLayoutOptions;
}
export type DiagramLayoutRunner = (request: DiagramLayoutRequest) => Promise<[string, DiagramPoint][]>;
export interface DiagramAsyncLayoutResult {
  positions: Map<string, DiagramPoint>;
  /** `worker` when the runner computed it, `main` when it fell back. */
  mode: 'worker' | 'main';
  elapsed: number;
  overBudget: boolean;
}

/** The pure function a layout worker runs for a posted request. */
export function diagramLayoutWorkerHandler(request: DiagramLayoutRequest): [string, DiagramPoint][] {
  return [...layoutDiagram(request.nodes, request.connectors, request.options)];
}

/**
 * Computes a layout through `runner` (typically a Web Worker round trip) and falls back to the calling
 * thread when no runner is given or it fails. `budget` (ms) only flags slow results so callers can degrade.
 */
export async function diagramLayoutAsync(
  request: DiagramLayoutRequest,
  runner?: DiagramLayoutRunner,
  budget = Infinity,
  now: () => number = () => Date.now(),
): Promise<DiagramAsyncLayoutResult> {
  const start = now();
  let mode: 'worker' | 'main' = 'main';
  let entries: [string, DiagramPoint][] | undefined;
  if (runner) {
    try { entries = await runner(request); mode = 'worker'; } catch { entries = undefined; }
  }
  entries ??= diagramLayoutWorkerHandler(request);
  const elapsed = now() - start;
  return { positions: new Map(entries), mode, elapsed, overBudget: elapsed > budget };
}

/** Ids in reading order of the active layout: rows for top-down layouts, columns for left-right, mirrored for rtl. */
export function diagramLayoutReadingOrder(
  nodes: readonly DiagramNode[],
  orientation: 'TB' | 'BT' | 'LR' | 'RL' = 'TB',
  rtl = false,
): string[] {
  const horizontal = orientation === 'LR' || orientation === 'RL';
  const flip = (orientation === 'BT' || orientation === 'RL') ? -1 : 1;
  const mirror = rtl ? -1 : 1;
  const key = (n: DiagramNode) => horizontal
    ? [flip * mirror * (n.x + n.width / 2), n.y]
    : [flip * n.y, mirror * (n.x + n.width / 2)];
  return [...nodes].sort((a, b) => {
    const ka = key(a), kb = key(b);
    return ka[0]! - kb[0]! || ka[1]! - kb[1]! || a.id.localeCompare(b.id);
  }).map((n) => n.id);
}

/** Spoken summary of a layout: node count, roots and number of levels, ordered like the visual structure. */
export function diagramLayoutSummary(
  nodes: readonly DiagramNode[],
  connectors: readonly DiagramConnector[],
  orientation: 'TB' | 'BT' | 'LR' | 'RL' = 'TB',
  rtl = false,
): string {
  const targets = new Set(connectors.map((c) => c.target.nodeId));
  const roots = nodes.filter((n) => !targets.has(n.id));
  const horizontal = orientation === 'LR' || orientation === 'RL';
  const levels = new Set(nodes.map((n) => Math.round((horizontal ? n.x : n.y) / 10))).size;
  const label = (n: DiagramNode) => typeof n.data?.label === 'string' ? n.data.label : n.id;
  const first = roots.slice(0, 3).map(label).join(', ');
  const dir = horizontal ? (orientation === 'RL' || rtl ? 'right to left' : 'left to right') : (orientation === 'BT' ? 'bottom to top' : 'top to bottom');
  return `${nodes.length} nodes in ${levels} levels, flowing ${dir}${rtl ? ' (mirrored)' : ''}. Starts at ${first || 'no node'}.`;
}

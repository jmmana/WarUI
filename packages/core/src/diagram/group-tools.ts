/** Nested groups, pools, lanes and phases: pure helpers (DIAG-A09). */
export interface DiagramBox {
  x: number;
  y: number;
  width: number;
  height: number;
}
export interface DiagramGroupNode extends DiagramBox {
  id: string;
  parentId?: string | null;
}
type P = { x: number; y: number };

/** F02 depth of every node; a cycle is reported instead of looping. */
export function diagramGroupDepths(nodes: readonly DiagramGroupNode[]): {
  depths: Record<string, number>;
  cycles: string[];
} {
  const by = new Map(nodes.map((n) => [n.id, n]));
  const depths: Record<string, number> = {};
  const cycles: string[] = [];
  for (const n of nodes) {
    let d = 0;
    const seen = new Set([n.id]);
    let cur = n.parentId ? by.get(n.parentId) : undefined;
    while (cur) {
      if (seen.has(cur.id)) {
        cycles.push(n.id);
        d = -1;
        break;
      }
      seen.add(cur.id);
      d++;
      cur = cur.parentId ? by.get(cur.parentId) : undefined;
    }
    depths[n.id] = d;
  }
  return { depths, cycles };
}

/** F03 header band size and the content area left for children. */
export function diagramGroupHeaderArea(
  g: DiagramBox,
  size = 28,
  side: 'top' | 'left' = 'top',
): DiagramBox {
  return side === 'top'
    ? { x: g.x, y: g.y + size, width: g.width, height: g.height - size }
    : { x: g.x + size, y: g.y, width: g.width - size, height: g.height };
}

/** F05 redirect edges that touch hidden children to the collapsed group; merge duplicates with a count. */
export function diagramCollapsedEdges(
  edges: readonly { id: string; from: string; to: string }[],
  collapsed: readonly string[],
  parentOf: (id: string) => string | null | undefined,
  merge = true,
) {
  const top = (id: string) => {
    let res = id;
    for (let cur: string | null | undefined = id; cur; cur = parentOf(cur))
      if (collapsed.includes(cur)) res = cur;
    return res;
  };
  const out = new Map<
    string,
    { id: string; from: string; to: string; count: number }
  >();
  for (const e of edges) {
    const from = top(e.from);
    const to = top(e.to);
    if (from === to) continue;
    const key = merge ? `${from}>${to}` : e.id;
    const hit = out.get(key);
    if (hit) hit.count++;
    else
      out.set(key, {
        id: merge && (from !== e.from || to !== e.to) ? key : e.id,
        from,
        to,
        count: 1,
      });
  }
  return [...out.values()];
}

/** F06 fit a group to its children; the shrink policy may forbid contraction. */
export function diagramGroupFit(
  group: DiagramBox,
  children: readonly DiagramBox[],
  padding = 16,
  header = 28,
  shrink: 'allow' | 'never' = 'allow',
): DiagramBox {
  if (!children.length) return group;
  const x1 = Math.min(...children.map((c) => c.x)) - padding;
  const y1 = Math.min(...children.map((c) => c.y)) - padding - header;
  const x2 = Math.max(...children.map((c) => c.x + c.width)) + padding;
  const y2 = Math.max(...children.map((c) => c.y + c.height)) + padding;
  if (shrink === 'never') {
    const nx = Math.min(group.x, x1),
      ny = Math.min(group.y, y1);
    return {
      x: nx,
      y: ny,
      width: Math.max(group.x + group.width, x2) - nx,
      height: Math.max(group.y + group.height, y2) - ny,
    };
  }
  return { x: x1, y: y1, width: x2 - x1, height: y2 - y1 };
}
/** F07 clamp a manual resize so children stay inside. */
export const diagramGroupClampResize = (
  next: DiagramBox,
  children: readonly DiagramBox[],
  padding = 16,
  header = 28,
): DiagramBox => {
  if (!children.length) return next;
  const need = diagramGroupFit(next, children, padding, header, 'never');
  const x = Math.min(next.x, need.x),
    y = Math.min(next.y, need.y);
  return {
    x,
    y,
    width: Math.max(next.x + next.width, need.x + need.width) - x,
    height: Math.max(next.y + next.height, need.y + need.height) - y,
  };
};

/** F08 innermost eligible group under a point (smallest area wins). */
export function diagramGroupDropTarget(
  groups: readonly (DiagramGroupNode & { accepts?: boolean })[],
  p: P,
  ignore: readonly string[] = [],
) {
  const hits = groups.filter(
    (g) =>
      g.accepts !== false &&
      !ignore.includes(g.id) &&
      p.x >= g.x &&
      p.x <= g.x + g.width &&
      p.y >= g.y &&
      p.y <= g.y + g.height,
  );
  return (
    hits.sort((a, b) => a.width * a.height - b.width * b.height)[0]?.id ?? null
  );
}
/** F09 does a drag detach a child? needs the child fully outside and the modifier when required. */
export function diagramGroupDetach(
  child: DiagramBox,
  group: DiagramBox,
  opts: { requireModifier?: boolean; modifier?: boolean } = {},
): boolean {
  const outside =
    child.x + child.width < group.x ||
    child.x > group.x + group.width ||
    child.y + child.height < group.y ||
    child.y > group.y + group.height;
  return outside && (!opts.requireModifier || !!opts.modifier);
}
/** F10 membership rule with a reason. */
export function diagramGroupMembershipCheck(
  node: { id: string; type: string },
  group: { id: string; type: string },
  action: 'enter' | 'leave',
  rule?: (
    n: { id: string; type: string },
    g: { id: string; type: string },
    a: 'enter' | 'leave',
  ) => boolean | string,
): { ok: boolean; reason: string } {
  const r = rule ? rule(node, group, action) : true;
  return r === true
    ? { ok: true, reason: '' }
    : {
        ok: false,
        reason:
          typeof r === 'string'
            ? r
            : `${node.type} cannot ${action} ${group.type}`,
      };
}
/** F11 translate a group and its descendants; optionally keep child coordinates relative. */
export function diagramGroupMove(
  nodes: readonly DiagramGroupNode[],
  id: string,
  dx: number,
  dy: number,
  relative = false,
) {
  const ids = new Set([id]);
  for (let grew = true; grew;) {
    grew = false;
    for (const n of nodes)
      if (n.parentId && ids.has(n.parentId) && !ids.has(n.id)) {
        ids.add(n.id);
        grew = true;
      }
  }
  return nodes
    .map((n) => (ids.has(n.id) ? { ...n, x: n.x + dx, y: n.y + dy } : n))
    .map((n) =>
      relative && n.id !== id && ids.has(n.id) ? { ...n, relativeTo: id } : n,
    );
}
/** F12 expand or collapse a subtree down to a depth. */
export function diagramGroupSubtreeState(
  nodes: readonly DiagramGroupNode[],
  rootId: string,
  depth: number,
  collapsed: readonly string[],
): string[] {
  const kids = (i: string) =>
    nodes.filter((n) => n.parentId === i).map((n) => n.id);
  const set = new Set(collapsed);
  const walk = (i: string, d: number) => {
    if (kids(i).length) {
      if (d >= depth) set.add(i);
      else set.delete(i);
      kids(i).forEach((k) => walk(k, d + 1));
    }
  };
  walk(rootId, 0);
  return [...set];
}
/** F13 shift nodes after a group changes size so gaps open or close. */
export function diagramGroupReflow(
  nodes: readonly (DiagramBox & { id: string })[],
  group: DiagramBox,
  delta: { dw: number; dh: number },
) {
  return nodes.map((n) => ({
    ...n,
    x: n.x >= group.x + group.width ? n.x + delta.dw : n.x,
    y:
      n.y >= group.y + group.height &&
      n.x < group.x + group.width &&
      n.x + n.width > group.x
        ? n.y + delta.dh
        : n.y,
  }));
}

/** F14-F19 pool / lane / phase geometry. */
export interface DiagramLane {
  id: string;
  size: number;
  children?: DiagramLane[];
}
export function diagramPoolLanes(
  pool: DiagramBox,
  lanes: readonly DiagramLane[],
  orientation: 'horizontal' | 'vertical' = 'horizontal',
  header = 28,
  depth = 0,
): { id: string; box: DiagramBox; level: number }[] {
  const total = lanes.reduce((a, l) => a + l.size, 0) || 1;
  const horiz = orientation === 'horizontal';
  const inner = horiz
    ? {
        x: pool.x + header,
        y: pool.y,
        width: pool.width - header,
        height: pool.height,
      }
    : {
        x: pool.x,
        y: pool.y + header,
        width: pool.width,
        height: pool.height - header,
      };
  let off = 0;
  return lanes.flatMap((l) => {
    const share = l.size / total;
    const box = horiz
      ? {
          x: inner.x,
          y: inner.y + off,
          width: inner.width,
          height: inner.height * share,
        }
      : {
          x: inner.x + off,
          y: inner.y,
          width: inner.width * share,
          height: inner.height,
        };
    off += horiz ? box.height : box.width;
    return [
      { id: l.id, box, level: depth },
      ...(l.children
        ? diagramPoolLanes(box, l.children, orientation, header, depth + 1)
        : []),
    ];
  });
}
export const diagramLaneEdit = {
  add: (l: readonly DiagramLane[], lane: DiagramLane) => [...l, lane],
  remove: (l: readonly DiagramLane[], id: string) =>
    l.filter((x) => x.id !== id),
  rename: (
    l: readonly (DiagramLane & { label?: string })[],
    id: string,
    label: string,
  ) => l.map((x) => (x.id === id ? { ...x, label } : x)),
  /** F18 reorder and resize separators. */
  move: (l: readonly DiagramLane[], from: number, to: number) => {
    const c = [...l];
    const [m] = c.splice(from, 1);
    if (m) c.splice(to, 0, m);
    return c;
  },
  resize: (l: readonly DiagramLane[], id: string, size: number, min = 40) =>
    l.map((x) => (x.id === id ? { ...x, size: Math.max(min, size) } : x)),
};
/** F17 cell of a node in the lane x phase matrix. */
export function diagramLanePhaseCell(
  p: P,
  lanes: { id: string; box: DiagramBox }[],
  phases: { id: string; from: number; to: number }[],
) {
  const lane = lanes.find(
    (l) => p.y >= l.box.y && p.y < l.box.y + l.box.height,
  );
  const phase = phases.find((f) => p.x >= f.from && p.x < f.to);
  return { lane: lane?.id ?? null, phase: phase?.id ?? null };
}
/** F19 transpose content when orientation flips. */
export const diagramTransposeBox = (
  b: DiagramBox,
  pool: DiagramBox,
): DiagramBox => ({
  x: pool.x + (b.y - pool.y),
  y: pool.y + (b.x - pool.x),
  width: b.height,
  height: b.width,
});

/** F20 compound layout: children laid out in a column inside each container, containers stacked among siblings. */
export function diagramCompoundLayout(
  nodes: readonly DiagramGroupNode[],
  gap = 20,
  padding = 16,
  header = 28,
) {
  const kids = (i: string | null) =>
    nodes.filter((n) => (n.parentId ?? null) === i);
  const res = new Map<string, DiagramBox>();
  const place = (
    parent: string | null,
    ox: number,
    oy: number,
  ): { width: number; height: number } => {
    let y = oy,
      w = 0;
    for (const n of kids(parent)) {
      const sub = kids(n.id);
      let size = { width: n.width, height: n.height };
      if (sub.length) {
        const inner = place(n.id, ox + padding, y + header + padding);
        size = {
          width: inner.width + padding * 2,
          height: inner.height + padding * 2 + header,
        };
      }
      res.set(n.id, { x: ox, y, ...size });
      y += size.height + gap;
      w = Math.max(w, size.width);
    }
    return { width: w, height: Math.max(0, y - oy - gap) };
  };
  place(null, 0, 0);
  return res;
}
/** F21 point on a group border facing another point. */
export function diagramGroupBorderPort(g: DiagramBox, toward: P): P {
  const cx = g.x + g.width / 2,
    cy = g.y + g.height / 2;
  const dx = toward.x - cx,
    dy = toward.y - cy;
  if (!dx && !dy) return { x: cx, y: g.y };
  const s = Math.min(
    g.width / 2 / (Math.abs(dx) || 1e-9),
    g.height / 2 / (Math.abs(dy) || 1e-9),
  );
  return { x: cx + dx * s, y: cy + dy * s };
}
/** F22 click / drill / subtree selection. */
export function diagramGroupSelect(
  nodes: readonly DiagramGroupNode[],
  hit: string,
  mode: 'group' | 'drill' | 'subtree',
  current: readonly string[] = [],
): string[] {
  const n = nodes.find((x) => x.id === hit);
  if (!n) return [];
  const top = (id: string): string => {
    const p = nodes.find((x) => x.id === id)?.parentId;
    return p ? top(p) : id;
  };
  if (mode === 'group') return [top(hit)];
  if (mode === 'drill') {
    const sel = current[0];
    return sel && (n.parentId === sel || top(hit) === sel) && hit !== sel
      ? [
          n.parentId === sel
            ? hit
            : (nodes.find(
                (x) =>
                  x.parentId === sel &&
                  diagramGroupDepths(nodes).depths[x.id] !== undefined &&
                  isDesc(nodes, hit, x.id),
              )?.id ?? hit),
        ]
      : [top(hit)];
  }
  return [
    top(hit),
    ...nodes.filter((x) => isDesc(nodes, x.id, top(hit))).map((x) => x.id),
  ];
}
function isDesc(
  nodes: readonly DiagramGroupNode[],
  id: string,
  anc: string,
): boolean {
  for (
    let p = nodes.find((x) => x.id === id)?.parentId;
    p;
    p = nodes.find((x) => x.id === p)?.parentId
  )
    if (p === anc) return true;
  return false;
}
/** F23 tree-like keyboard navigation and outline. */
export function diagramGroupNavigate(
  nodes: readonly DiagramGroupNode[],
  cur: string,
  key: 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight',
): string {
  const n = nodes.find((x) => x.id === cur);
  if (!n) return cur;
  const sibs = nodes.filter(
    (x) => (x.parentId ?? null) === (n.parentId ?? null),
  );
  const i = sibs.indexOf(n);
  if (key === 'ArrowDown') return sibs[i + 1]?.id ?? cur;
  if (key === 'ArrowUp') return sibs[i - 1]?.id ?? cur;
  if (key === 'ArrowLeft') return n.parentId ?? cur;
  return nodes.find((x) => x.parentId === cur)?.id ?? cur;
}
export function diagramGroupOutline(
  nodes: readonly DiagramGroupNode[],
  parent: string | null = null,
  level = 1,
): { id: string; level: number }[] {
  return nodes
    .filter((n) => (n.parentId ?? null) === parent)
    .flatMap((n) => [
      { id: n.id, level },
      ...diagramGroupOutline(nodes, n.id, level + 1),
    ]);
}
/** F24 batch compound operations into one undo step. */
export class DiagramTransaction<S> {
  private past: S[] = [];
  private open: { s: S } | null = null;
  constructor(public state: S) {}
  begin() {
    this.open = { s: this.state };
  }
  apply(fn: (s: S) => S) {
    if (!this.open) this.past.push(this.state);
    this.state = fn(this.state);
  }
  commit() {
    if (this.open) {
      this.past.push(this.open.s);
      this.open = null;
    }
  }
  undo() {
    const p = this.past.pop();
    if (p !== undefined) this.state = p;
    return this.state;
  }
  get depth() {
    return this.past.length;
  }
}
/** F25 flat <-> nested hierarchy JSON. */
export interface DiagramHierarchyNode {
  id: string;
  collapsed?: boolean;
  children?: DiagramHierarchyNode[];
}
export const diagramHierarchyNest = (
  flat: readonly {
    id: string;
    parentId?: string | null;
    collapsed?: boolean;
  }[],
  parent: string | null = null,
): DiagramHierarchyNode[] =>
  flat
    .filter((n) => (n.parentId ?? null) === parent)
    .map((n) => {
      const c = diagramHierarchyNest(flat, n.id);
      return {
        id: n.id,
        ...(n.collapsed ? { collapsed: true } : {}),
        ...(c.length ? { children: c } : {}),
      };
    });
export const diagramHierarchyFlatten = (
  tree: readonly DiagramHierarchyNode[],
  parent: string | null = null,
): { id: string; parentId: string | null; collapsed?: boolean }[] =>
  tree.flatMap((n) => [
    { id: n.id, parentId: parent, ...(n.collapsed ? { collapsed: true } : {}) },
    ...diagramHierarchyFlatten(n.children ?? [], n.id),
  ]);
/** F26 lazy children loader with loading / error / retry states. */
export class DiagramLazyGroup<T> {
  status: 'idle' | 'loading' | 'loaded' | 'error' = 'idle';
  children: T[] = [];
  constructor(private load: () => Promise<T[]>) {}
  async expand() {
    if (this.status === 'loading' || this.status === 'loaded')
      return this.status;
    this.status = 'loading';
    try {
      this.children = await this.load();
      this.status = 'loaded';
    } catch {
      this.status = 'error';
    }
    return this.status;
  }
  retry() {
    if (this.status === 'error') this.status = 'idle';
    return this.expand();
  }
}

/** Event bus, model API, graph analysis, checkpoints and recorder (DIAG-A20). */
export type DiagramListener<A> = (args: A) => void;
export interface DiagramEventArgs {
  cancel?: () => void;
  stopImmediatePropagation?: () => void;
  reason?: string;
  waitUntil?: (p: Promise<boolean>) => void;
}

/** F19, F20 event bus: on, off, once, wildcard, namespaces, priority, stopImmediatePropagation. */
export class DiagramEventBus<
  M extends Record<string, unknown> = Record<string, unknown>,
> {
  private subs: {
    name: string;
    fn: (a: never) => void;
    priority: number;
    once: boolean;
    ns: string;
    seq: number;
  }[] = [];
  private seq = 0;
  on<K extends keyof M & string>(
    name: K | `${string}.${string}` | '*',
    fn: DiagramListener<M[K]>,
    o: { priority?: number; once?: boolean } = {},
  ) {
    const [n, ns = ''] = name.split('.');
    this.subs.push({
      name: n!,
      fn: fn,
      priority: o.priority ?? 0,
      once: !!o.once,
      ns,
      seq: this.seq++,
    });
    return () => this.off(name, fn);
  }
  once<K extends keyof M & string>(name: K, fn: DiagramListener<M[K]>) {
    return this.on(name, fn, { once: true });
  }
  off(name: string, fn?: unknown) {
    const [n, ns = ''] = name.split('.');
    this.subs = this.subs.filter(
      (s) =>
        !(
          (n === '' || s.name === n) &&
          (!ns || s.ns === ns) &&
          (!fn || s.fn === fn)
        ),
    );
  }
  emit<K extends keyof M & string>(name: K, args: M[K]): { stopped: boolean } {
    let stopped = false;
    const list = this.subs
      .filter((s) => s.name === name || s.name === '*')
      .sort((a, b) => b.priority - a.priority || a.seq - b.seq);
    const a = args as DiagramEventArgs;
    const prev =
      a && typeof a === 'object' ? a.stopImmediatePropagation : undefined;
    if (a && typeof a === 'object')
      a.stopImmediatePropagation = () => {
        stopped = true;
      };
    for (const s of list) {
      if (s.once) this.subs = this.subs.filter((x) => x !== s);
      (s.fn as DiagramListener<M[K]>)(args);
      if (stopped) break;
    }
    if (a && typeof a === 'object') a.stopImmediatePropagation = prev;
    return { stopped };
  }
  get count() {
    return this.subs.length;
  }
}
/** F01 lifecycle: construction to teardown in a documented order. */
export const DIAGRAM_LIFECYCLE = [
  'created',
  'connected',
  'initialized',
  'ready',
  'disconnected',
  'destroyed',
] as const;
export class DiagramLifecycle {
  readonly log: string[] = [];
  private i = -1;
  advance(to: (typeof DIAGRAM_LIFECYCLE)[number]) {
    const t = DIAGRAM_LIFECYCLE.indexOf(to);
    if (t !== this.i + 1 && !(to === 'connected' && this.i >= 4)) return false;
    this.i = t;
    this.log.push(to);
    return true;
  }
}
/** F05, F06 cancelable before-events with optional async decision. */
export async function diagramBefore(
  bus: DiagramEventBus<Record<string, unknown>>,
  name: string,
  args: Record<string, unknown> = {},
): Promise<{ allowed: boolean; reason?: string }> {
  let cancelled = false,
    reason: string | undefined;
  const pending: Promise<boolean>[] = [];
  const a = {
    ...args,
    cancel: () => {
      cancelled = true;
    },
    get reason() {
      return reason;
    },
    set reason(r: string | undefined) {
      reason = r;
    },
    waitUntil: (p: Promise<boolean>) => {
      pending.push(p);
    },
  };
  bus.emit(name, a);
  const decisions = await Promise.all(pending);
  return { allowed: !cancelled && decisions.every(Boolean), reason };
}

/** F07-F10 model API. */
export interface ApiNode {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  [k: string]: unknown;
}
export interface ApiLink {
  id: string;
  from: string;
  to: string;
  [k: string]: unknown;
}
export class DiagramModelApi {
  private nodes = new Map<string, ApiNode>();
  private links = new Map<string, ApiLink>();
  private n = 0;
  readonly changes: {
    op: 'add' | 'remove' | 'update';
    kind: 'node' | 'link';
    id: string;
    fields?: string[];
  }[] = [];
  private tx = 0;
  private txStart = 0;
  constructor(readonly bus = new DiagramEventBus<Record<string, unknown>>()) {}
  private note(c: DiagramModelApi['changes'][number]) {
    this.changes.push(c);
    if (!this.tx) this.bus.emit('dataChanged', { changes: [c] });
  }
  /** F07 defaults for missing id, size and position. */
  addNode(p: Partial<ApiNode>): ApiNode {
    const node = {
      x: 0,
      y: 0,
      width: 120,
      height: 60,
      ...p,
      id: p.id ?? `node-${++this.n}`,
    } as ApiNode;
    if (this.nodes.has(node.id)) throw new Error(`Duplicate id ${node.id}`);
    this.nodes.set(node.id, node);
    this.note({ op: 'add', kind: 'node', id: node.id });
    return structuredClone(node);
  }
  addNodes(list: Partial<ApiNode>[]) {
    return list.map((p) => this.addNode(p));
  }
  addLink(p: Partial<ApiLink> & { from: string; to: string }): ApiLink {
    if (!this.nodes.has(p.from) || !this.nodes.has(p.to))
      throw new Error('Link ends must exist');
    const l = { ...p, id: p.id ?? `link-${++this.n}` } as ApiLink;
    this.links.set(l.id, l);
    this.note({ op: 'add', kind: 'link', id: l.id });
    return { ...l };
  }
  /** F08 remove with a cascade policy for attached links. */
  removeNode(
    id: string,
    cascade: 'remove-links' | 'keep-links' | 'refuse' = 'remove-links',
  ): boolean {
    if (!this.nodes.has(id)) return false;
    const attached = [...this.links.values()].filter(
      (l) => l.from === id || l.to === id,
    );
    if (attached.length && cascade === 'refuse') return false;
    if (cascade === 'remove-links')
      attached.forEach((l) => this.removeLink(l.id));
    this.nodes.delete(id);
    this.note({ op: 'remove', kind: 'node', id });
    return true;
  }
  removeNodes(
    pred: string[] | ((n: ApiNode) => boolean),
    cascade?: 'remove-links' | 'keep-links' | 'refuse',
  ) {
    const ids = Array.isArray(pred)
      ? pred
      : [...this.nodes.values()].filter(pred).map((n) => n.id);
    return ids.filter((i) => this.removeNode(i, cascade)).length;
  }
  removeLink(id: string) {
    if (!this.links.delete(id)) return false;
    this.note({ op: 'remove', kind: 'link', id });
    return true;
  }
  /** F09 shallow merge or deep path update. */
  updateNode(id: string, patch: Record<string, unknown>, deep = false) {
    const n = this.nodes.get(id);
    if (!n) return false;
    for (const [k, v] of Object.entries(patch)) {
      if (deep && k.includes('.')) {
        const parts = k.split('.');
        let o = n as Record<string, unknown>;
        for (const p of parts.slice(0, -1))
          o = (o[p] ??= {}) as Record<string, unknown>;
        o[parts.at(-1)!] = v;
      } else n[k] = v;
    }
    this.note({ op: 'update', kind: 'node', id, fields: Object.keys(patch) });
    return true;
  }
  updateLink(id: string, patch: Record<string, unknown>) {
    const l = this.links.get(id);
    if (!l) return false;
    Object.assign(l, patch);
    this.note({ op: 'update', kind: 'link', id, fields: Object.keys(patch) });
    return true;
  }
  /** F10 queries return snapshots. */
  getNode(id: string) {
    const n = this.nodes.get(id);
    return n ? structuredClone(n) : null;
  }
  findNodes(pred: (n: ApiNode) => boolean) {
    return [...this.nodes.values()].filter(pred).map((n) => structuredClone(n));
  }
  linksOf(id: string) {
    return [...this.links.values()]
      .filter((l) => l.from === id || l.to === id)
      .map((l) => ({ ...l }));
  }
  nodesIn(r: { x: number; y: number; width: number; height: number }) {
    return this.findNodes(
      (n) =>
        n.x < r.x + r.width &&
        n.x + n.width > r.x &&
        n.y < r.y + r.height &&
        n.y + n.height > r.y,
    );
  }
  get graph() {
    return {
      nodes: [...this.nodes.values()].map((n) => ({ id: n.id })),
      edges: [...this.links.values()].map((l) => ({
        id: l.id,
        from: l.from,
        to: l.to,
      })),
    };
  }
  /** F11 one coalesced event for a transaction; failures roll back. */
  transaction<T>(fn: () => T): T {
    const snap = {
      n: new Map([...this.nodes].map(([k, v]) => [k, structuredClone(v)])),
      l: new Map([...this.links].map(([k, v]) => [k, { ...v }])),
    };
    this.tx++;
    this.txStart = this.changes.length;
    try {
      const r = fn();
      this.tx--;
      if (!this.tx)
        this.bus.emit('dataChanged', {
          changes: this.changes.slice(this.txStart),
        });
      return r;
    } catch (e) {
      this.tx = 0;
      this.nodes = snap.n;
      this.links = snap.l;
      this.changes.length = this.txStart;
      throw e;
    }
  }
  /** F22 checkpoints and changes since. */
  private marks = new Map<string, number>();
  checkpoint(name: string) {
    this.marks.set(name, this.changes.length);
  }
  getChangesSince(name: string) {
    return this.changes.slice(this.marks.get(name) ?? 0);
  }
  toJSON() {
    return JSON.stringify({
      version: 1,
      nodes: [...this.nodes.values()],
      links: [...this.links.values()],
    });
  }
  load(json: string) {
    const d = JSON.parse(json) as {
      version: number;
      nodes: ApiNode[];
      links: ApiLink[];
    };
    if (d.version !== 1) throw new Error('Unsupported version');
    this.nodes = new Map(d.nodes.map((x) => [x.id, x]));
    this.links = new Map(d.links.map((x) => [x.id, x]));
  }
}

/** F12-F14 graph helpers. */
type G = {
  nodes: { id: string }[];
  edges: { from: string; to: string; weight?: number }[];
};
const out = (g: G, id: string) =>
  g.edges.filter((e) => e.from === id).map((e) => e.to);
const inn = (g: G, id: string) =>
  g.edges.filter((e) => e.to === id).map((e) => e.from);
export const diagramNeighbors = (g: G, id: string) => [
  ...new Set([...out(g, id), ...inn(g, id)]),
];
export const diagramSuccessors = (g: G, id: string) => out(g, id);
export const diagramPredecessors = (g: G, id: string) => inn(g, id);
function reach(g: G, id: string, next: (g: G, id: string) => string[]) {
  const seen = new Set<string>();
  const st = [id];
  while (st.length)
    for (const n of next(g, st.pop()!))
      if (!seen.has(n)) {
        seen.add(n);
        st.push(n);
      }
  return [...seen];
}
export const diagramDescendants = (g: G, id: string) => reach(g, id, out);
export const diagramAncestors = (g: G, id: string) => reach(g, id, inn);
export function* diagramBfs(g: G, start: string): Generator<string> {
  const seen = new Set([start]);
  const q = [start];
  while (q.length) {
    const c = q.shift()!;
    yield c;
    for (const n of out(g, c))
      if (!seen.has(n)) {
        seen.add(n);
        q.push(n);
      }
  }
}
export function* diagramDfs(g: G, start: string): Generator<string> {
  const seen = new Set<string>();
  const st = [start];
  while (st.length) {
    const c = st.pop()!;
    if (seen.has(c)) continue;
    seen.add(c);
    yield c;
    st.push(...out(g, c).reverse());
  }
}
/** F13 shortest path (Dijkstra with weight accessor) and simple paths. */
export function diagramShortestPath(
  g: G,
  from: string,
  to: string,
  weight: (e: G['edges'][number]) => number = () => 1,
): string[] | null {
  const dist = new Map<string, number>([[from, 0]]),
    prev = new Map<string, string>(),
    todo = new Set(g.nodes.map((n) => n.id));
  while (todo.size) {
    let u: string | null = null;
    for (const t of todo)
      if (dist.has(t) && (u === null || dist.get(t)! < dist.get(u)!)) u = t;
    if (u === null) break;
    todo.delete(u);
    if (u === to) break;
    for (const e of g.edges.filter((x) => x.from === u)) {
      const d = dist.get(u)! + weight(e);
      if (d < (dist.get(e.to) ?? Infinity)) {
        dist.set(e.to, d);
        prev.set(e.to, u);
      }
    }
  }
  if (!dist.has(to)) return null;
  const path = [to];
  while (path[0] !== from) path.unshift(prev.get(path[0]!)!);
  return path;
}
export function diagramAllPaths(
  g: G,
  from: string,
  to: string,
  limit = 100,
  maxDepth = 12,
): string[][] {
  const res: string[][] = [];
  const walk = (c: string, path: string[]) => {
    if (res.length >= limit || path.length > maxDepth) return;
    if (c === to) {
      res.push(path);
      return;
    }
    for (const n of out(g, c)) if (!path.includes(n)) walk(n, [...path, n]);
  };
  walk(from, [from]);
  return res;
}
/** F14 analysis. */
export function diagramTopologicalOrder(g: G): string[] | null {
  const deg = new Map(g.nodes.map((n) => [n.id, 0]));
  g.edges.forEach((e) => deg.set(e.to, (deg.get(e.to) ?? 0) + 1));
  const q = [...deg].filter(([, d]) => d === 0).map(([k]) => k),
    res: string[] = [];
  while (q.length) {
    const c = q.shift()!;
    res.push(c);
    for (const n of out(g, c)) {
      deg.set(n, deg.get(n)! - 1);
      if (deg.get(n) === 0) q.push(n);
    }
  }
  return res.length === g.nodes.length ? res : null;
}
export function diagramComponents(g: G): string[][] {
  const seen = new Set<string>(),
    comps: string[][] = [];
  for (const n of g.nodes) {
    if (seen.has(n.id)) continue;
    const c = [n.id];
    seen.add(n.id);
    for (let i = 0; i < c.length; i++)
      for (const m of diagramNeighbors(g, c[i]!))
        if (!seen.has(m)) {
          seen.add(m);
          c.push(m);
        }
    comps.push(c);
  }
  return comps;
}
export const diagramRoots = (g: G) =>
  g.nodes.filter((n) => !inn(g, n.id).length).map((n) => n.id);
export const diagramLeaves = (g: G) =>
  g.nodes.filter((n) => !out(g, n.id).length).map((n) => n.id);
/** F15 run a named layout with progress events. */
export async function diagramRunLayout(
  bus: DiagramEventBus<Record<string, unknown>>,
  name: string,
  run: (progress: (p: number) => void) => unknown,
) {
  bus.emit('layoutStarted', { name });
  try {
    const r = await run((p) =>
      bus.emit('layoutProgress', { name, progress: p }),
    );
    bus.emit('layoutCompleted', { name });
    return r;
  } catch (error) {
    bus.emit('layoutFailed', { name, error });
    throw error;
  }
}
/** F17, F18 drag and link-draw events with cancel and position adjustment. */
export function diagramDragProposal(
  bus: DiagramEventBus<Record<string, unknown>>,
  id: string,
  from: { x: number; y: number },
  to: { x: number; y: number },
) {
  const a = {
    id,
    position: { ...to },
    from,
    cancelled: false,
    cancel() {
      a.cancelled = true;
    },
  };
  bus.emit('drag', a);
  return a.cancelled ? null : a.position;
}
export function diagramLinkDraw(
  bus: DiagramEventBus<Record<string, unknown>>,
  from: string,
  to: string | null,
  validate?: (f: string, t: string) => boolean | string,
) {
  bus.emit('linkDrawMove', { from, to });
  const ok = to === null ? false : validate ? validate(from, to) : true;
  bus.emit('linkDrawEnd', {
    from,
    to,
    valid: ok === true,
    reason: typeof ok === 'string' ? ok : undefined,
  });
  return ok === true;
}
/** F24 event names in each framework's convention. */
export function diagramFrameworkEventName(
  name: string,
  fw: 'react' | 'angular' | 'vue' | 'web',
) {
  const pascal = name.replace(/(^|[-_])(\w)/g, (_m, _s, c: string) =>
      c.toUpperCase(),
    ),
    kebab = name.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
  return fw === 'react'
    ? `on${pascal[0]!.toUpperCase()}${pascal.slice(1)}`
    : fw === 'angular'
      ? `(${name})`
      : fw === 'vue'
        ? `@${kebab}`
        : kebab;
}
/** F25 local-only recorder with replay. */
export class DiagramRecorder {
  trace: { t: number; action: string; args: unknown }[] = [];
  constructor(
    private readonly now: () => number = Date.now,
    public enabled = false,
  ) {}
  record(action: string, args: unknown) {
    if (this.enabled)
      this.trace.push({
        t: this.now(),
        action,
        args: JSON.parse(JSON.stringify(args ?? null)) as unknown,
      });
  }
  serialize() {
    return JSON.stringify(this.trace);
  }
  static replay(json: string, handlers: Record<string, (a: unknown) => void>) {
    let n = 0;
    for (const s of JSON.parse(json) as { action: string; args: unknown }[]) {
      handlers[s.action]?.(s.args);
      n++;
    }
    return n;
  }
}

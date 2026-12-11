/** Data binding, change tracking, lazy loading and remote adapters (DIAG-A14). */
export interface BoundNode {
  id: string;
  text?: string;
  parentId?: string | null;
  source?: unknown;
  [k: string]: unknown;
}
export interface BoundEdge {
  id: string;
  from: string;
  to: string;
  source?: unknown;
}
export type FieldSpec<T> = string | ((item: T) => unknown);

/** F09 a mapped field is a property name or a getter. */
const str = (v: unknown): string =>
  typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean'
    ? String(v)
    : '';

export function diagramResolveField<T extends object>(
  item: T,
  spec: FieldSpec<T> | undefined,
  fallback?: string,
): unknown {
  if (typeof spec === 'function') return spec(item);
  return (item as Record<string, unknown>)[spec ?? fallback ?? ''];
}
/** F04 flat array with parent keys. F10 each node keeps its source object. */
export function diagramFromParentKeys<T extends object>(
  items: readonly T[],
  m: { key: FieldSpec<T>; parent: FieldSpec<T>; text?: FieldSpec<T> },
) {
  const nodes: BoundNode[] = items.map((it) => ({
    id: str(diagramResolveField(it, m.key)),
    text: str(diagramResolveField(it, m.text, 'text')),
    parentId: null,
    source: it,
  }));
  const ids = new Set(nodes.map((n) => n.id));
  const edges: BoundEdge[] = [];
  items.forEach((it, i) => {
    const p = str(diagramResolveField(it, m.parent));
    if (p && ids.has(p))
      edges.push({ id: `${p}->${nodes[i]!.id}`, from: p, to: nodes[i]!.id });
  });
  return { nodes, edges };
}
/** F05 nested children. */
export function diagramFromNested<T extends object>(
  items: readonly T[],
  m: { key: FieldSpec<T>; children?: string; text?: FieldSpec<T> },
) {
  const nodes: BoundNode[] = [];
  const edges: BoundEdge[] = [];
  const walk = (list: readonly T[], parent: string | null) => {
    for (const it of list) {
      const id = str(diagramResolveField(it, m.key));
      nodes.push({
        id,
        text: str(diagramResolveField(it, m.text, 'text')),
        parentId: null,
        source: it,
      });
      if (parent) edges.push({ id: `${parent}->${id}`, from: parent, to: id });
      walk(
        ((it as Record<string, unknown>)[m.children ?? 'children'] as
          T[] | undefined) ?? [],
        id,
      );
    }
  };
  walk(items, null);
  return { nodes, edges };
}
/** F06 adjacency map with optional metadata. */
export function diagramFromAdjacency(
  map: Record<string, readonly string[]>,
  meta: Record<string, Record<string, unknown>> = {},
) {
  const ids = new Set<string>();
  for (const [k, v] of Object.entries(map)) {
    ids.add(k);
    v.forEach((x) => ids.add(x));
  }
  const nodes: BoundNode[] = [...ids].map((id) => ({
    id,
    text: id,
    ...meta[id],
  }));
  const edges: BoundEdge[] = Object.entries(map).flatMap(([from, tos]) =>
    tos.map((to) => ({ id: `${from}->${to}`, from, to })),
  );
  return { nodes, edges };
}
/** F07 square matrix; non-zero cells become edges (weight kept). */
export function diagramFromMatrix(
  matrix: readonly (readonly number[])[],
  labels: readonly string[],
) {
  const nodes: BoundNode[] = labels.map((l) => ({ id: l, text: l }));
  const edges: (BoundEdge & { weight: number })[] = [];
  matrix.forEach((row, i) =>
    row.forEach((w, j) => {
      if (w && labels[i] && labels[j])
        edges.push({
          id: `${labels[i]}->${labels[j]}`,
          from: labels[i],
          to: labels[j],
          weight: w,
        });
    }),
  );
  return { nodes, edges };
}
/** F08 report problems instead of failing. */
export interface DiagramDataIssue {
  kind: 'dangling-edge' | 'duplicate-key' | 'cycle' | 'type-mismatch';
  id: string;
  detail?: string;
}
export function diagramValidateData(
  nodes: readonly { id: unknown }[],
  edges: readonly { id?: string; from: unknown; to: unknown }[],
): DiagramDataIssue[] {
  const issues: DiagramDataIssue[] = [];
  const seen = new Set<string>();
  for (const n of nodes) {
    if (typeof n.id !== 'string') {
      issues.push({
        kind: 'type-mismatch',
        id: String(n.id),
        detail: 'id must be a string',
      });
      continue;
    }
    if (seen.has(n.id)) issues.push({ kind: 'duplicate-key', id: n.id });
    seen.add(n.id);
  }
  const adj = new Map<string, string[]>();
  for (const e of edges) {
    if (!seen.has(String(e.from)) || !seen.has(String(e.to))) {
      issues.push({
        kind: 'dangling-edge',
        id: e.id ?? `${String(e.from)}->${String(e.to)}`,
      });
      continue;
    }
    (
      adj.get(String(e.from)) ??
      adj.set(String(e.from), []).get(String(e.from))!
    ).push(String(e.to));
  }
  const state = new Map<string, number>();
  const visit = (id: string): boolean => {
    if (state.get(id) === 1) return true;
    if (state.get(id) === 2) return false;
    state.set(id, 1);
    const cyc = (adj.get(id) ?? []).some(visit);
    state.set(id, 2);
    return cyc;
  };
  for (const id of seen)
    if (visit(id)) {
      issues.push({ kind: 'cycle', id });
      break;
    }
  return issues;
}
/** F12 write an edit back into the bound source array. */
export function diagramWriteBack<T extends Record<string, unknown>>(
  source: T[],
  change: {
    op: 'update' | 'add' | 'remove';
    key: string;
    patch?: Partial<T>;
    item?: T;
  },
  keyField = 'id',
): T[] {
  if (change.op === 'add' && change.item) {
    source.push(change.item);
    return source;
  }
  const i = source.findIndex((s) => String(s[keyField]) === change.key);
  if (i < 0) return source;
  if (change.op === 'remove') source.splice(i, 1);
  else if (change.patch) Object.assign(source[i]!, change.patch);
  return source;
}
/** F13 immutable change patches instead of mutation. */
export type DiagramPatch =
  | { op: 'add'; item: BoundNode }
  | { op: 'update'; id: string; patch: Record<string, unknown> }
  | { op: 'remove'; id: string };
export function diagramChangePatches(
  prev: readonly BoundNode[],
  next: readonly BoundNode[],
): DiagramPatch[] {
  const p = new Map(prev.map((n) => [n.id, n]));
  const out: DiagramPatch[] = [];
  for (const n of next) {
    const o = p.get(n.id);
    if (!o) {
      out.push({ op: 'add', item: n });
      continue;
    }
    const patch = Object.fromEntries(
      Object.entries(n).filter(
        ([k, v]) => JSON.stringify(o[k]) !== JSON.stringify(v),
      ),
    );
    if (Object.keys(patch).length) out.push({ op: 'update', id: n.id, patch });
    p.delete(n.id);
  }
  for (const id of new Set(
    [...p.keys()].filter((id) => !next.some((n) => n.id === id)),
  ))
    out.push({ op: 'remove', id });
  return out;
}
export function diagramApplyPatches(
  list: readonly BoundNode[],
  patches: readonly DiagramPatch[],
): BoundNode[] {
  let out = [...list];
  for (const p of patches) {
    if (p.op === 'add') out.push(p.item);
    else if (p.op === 'remove') out = out.filter((n) => n.id !== p.id);
    else out = out.map((n) => (n.id === p.id ? { ...n, ...p.patch } : n));
  }
  return out;
}
/** F14 + F15 change tracking with accept, reject and per-field revert. */
export class DiagramChangeTracker {
  private base = new Map<string, BoundNode>();
  private cur = new Map<string, BoundNode>();
  constructor(items: readonly BoundNode[]) {
    items.forEach((n) => {
      this.base.set(n.id, structuredClone(n));
      this.cur.set(n.id, structuredClone(n));
    });
  }
  get items() {
    return [...this.cur.values()];
  }
  add(n: BoundNode) {
    this.cur.set(n.id, structuredClone(n));
  }
  update(id: string, patch: Record<string, unknown>) {
    const c = this.cur.get(id);
    if (c) this.cur.set(id, { ...c, ...patch });
  }
  remove(id: string) {
    this.cur.delete(id);
  }
  get changes() {
    return {
      added: [...this.cur.keys()].filter((id) => !this.base.has(id)),
      removed: [...this.base.keys()].filter((id) => !this.cur.has(id)),
      modified: [...this.cur.keys()].filter(
        (id) => this.base.has(id) && this.dirtyFields(id).length > 0,
      ),
    };
  }
  dirtyFields(id: string): string[] {
    const b = this.base.get(id),
      c = this.cur.get(id);
    if (!b || !c) return [];
    return [...new Set([...Object.keys(b), ...Object.keys(c)])].filter(
      (k) => JSON.stringify(b[k]) !== JSON.stringify(c[k]),
    );
  }
  isDirty(id?: string) {
    const c = this.changes;
    return id
      ? [...c.added, ...c.removed, ...c.modified].includes(id)
      : c.added.length + c.removed.length + c.modified.length > 0;
  }
  revertField(id: string, field: string) {
    const b = this.base.get(id),
      c = this.cur.get(id);
    if (b && c) this.cur.set(id, { ...c, [field]: b[field] });
  }
  revertItem(id: string) {
    const b = this.base.get(id);
    if (b) this.cur.set(id, structuredClone(b));
    else this.cur.delete(id);
  }
  accept() {
    this.base = new Map([...this.cur].map(([k, v]) => [k, structuredClone(v)]));
  }
  reject() {
    this.cur = new Map([...this.base].map(([k, v]) => [k, structuredClone(v)]));
  }
}
/** F16 batch many operations; render once at the end. */
export function diagramBatchUpdate<T>(apply: () => T, flush: () => void): T {
  try {
    return apply();
  } finally {
    flush();
  }
}
/** F17, F18, F23 lazy children with error, retry, abort and paging. */
export interface DiagramChildLoader<T> {
  (
    parentId: string,
    ctx: { signal: AbortSignal; page: number },
  ): Promise<{ items: T[]; hasMore?: boolean }>;
}
export class DiagramLazyChildren<T> {
  status: 'idle' | 'loading' | 'loaded' | 'error' = 'idle';
  items: T[] = [];
  hasMore = false;
  page = 0;
  private ctl: AbortController | null = null;
  constructor(
    private readonly parentId: string,
    private readonly load: DiagramChildLoader<T>,
  ) {}
  async expand(): Promise<void> {
    if (this.status === 'loading') return;
    this.status = 'loading';
    this.ctl = new AbortController();
    try {
      const r = await this.load(this.parentId, {
        signal: this.ctl.signal,
        page: this.page,
      });
      if (this.ctl.signal.aborted) {
        this.status = 'idle';
        return;
      }
      this.items.push(...r.items);
      this.hasMore = !!r.hasMore;
      this.page++;
      this.status = 'loaded';
    } catch {
      this.status = this.ctl?.signal.aborted ? 'idle' : 'error';
    }
  }
  /** F23 "load more" placeholder. */
  loadMore() {
    return this.hasMore ? this.expand() : Promise.resolve();
  }
  retry() {
    if (this.status === 'error') this.status = 'idle';
    return this.expand();
  }
  cancel() {
    this.ctl?.abort();
  }
}
/** F19 apply pushed deltas. */
export function diagramApplyDeltas(
  list: readonly BoundNode[],
  deltas: readonly (
    | { op: 'add'; item: BoundNode }
    | { op: 'update'; id: string; patch: Record<string, unknown> }
    | { op: 'remove'; id: string }
  )[],
): BoundNode[] {
  return diagramApplyPatches(list, deltas);
}
/** F20, F22 adapter contract and a REST adapter. */
export interface DiagramDataAdapter {
  load(): Promise<{ nodes: BoundNode[]; edges: BoundEdge[] }>;
  loadChildren?(
    parentId: string,
    page?: number,
  ): Promise<{ nodes: BoundNode[]; edges: BoundEdge[]; hasMore?: boolean }>;
  save?(changes: {
    added: BoundNode[];
    modified: BoundNode[];
    removed: string[];
  }): Promise<{
    keys?: Record<string, string>;
    errors?: Record<string, string>;
  }>;
  dispose?(): void;
}
export function diagramRestAdapter(cfg: {
  baseUrl: string;
  headers?: Record<string, string>;
  fetch: (
    url: string,
    init?: { method?: string; headers?: Record<string, string>; body?: string },
  ) => Promise<{ ok: boolean; json(): Promise<unknown> }>;
  map?: (json: unknown) => { nodes: BoundNode[]; edges: BoundEdge[] };
  childrenUrl?: (id: string, page: number) => string;
}): DiagramDataAdapter {
  const get = async (url: string) => {
    const r = await cfg.fetch(url, { headers: cfg.headers });
    if (!r.ok) throw new Error(`HTTP error for ${url}`);
    return r.json();
  };
  const map =
    cfg.map ??
    ((j: unknown) => j as { nodes: BoundNode[]; edges: BoundEdge[] });
  return {
    load: async () => map(await get(cfg.baseUrl)),
    loadChildren: async (id, page = 0) => ({
      ...map(
        await get(
          (
            cfg.childrenUrl ??
            ((i, p) => `${cfg.baseUrl}/${i}/children?page=${p}`)
          )(id, page),
        ),
      ),
      hasMore: false,
    }),
    save: async (c) => {
      const r = await cfg.fetch(cfg.baseUrl, {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...cfg.headers },
        body: JSON.stringify(c),
      });
      return r.ok
        ? ((await r.json()) as { keys?: Record<string, string> })
        : { errors: { _: 'save failed' } };
    },
  };
}
/** F21 send tracked changes in batch or per item and apply server keys. */
export async function diagramSyncChanges(
  adapter: DiagramDataAdapter,
  c: { added: BoundNode[]; modified: BoundNode[]; removed: string[] },
  mode: 'batch' | 'item' = 'batch',
) {
  if (!adapter.save)
    return {
      keys: {} as Record<string, string>,
      errors: {} as Record<string, string>,
      calls: 0,
    };
  const parts =
    mode === 'batch'
      ? [c]
      : [
          ...c.added.map((n) => ({ added: [n], modified: [], removed: [] })),
          ...c.modified.map((n) => ({ added: [], modified: [n], removed: [] })),
          ...c.removed.map((id) => ({
            added: [],
            modified: [],
            removed: [id],
          })),
        ];
  const keys: Record<string, string> = {},
    errors: Record<string, string> = {};
  for (const p of parts) {
    const r = await adapter.save(p);
    Object.assign(keys, r.keys);
    Object.assign(errors, r.errors);
  }
  return { keys, errors, calls: parts.length };
}
/** F24 export in mapped field names and import back. */
export function diagramExportModel(
  nodes: readonly BoundNode[],
  map: Record<string, string> = {},
  view?: { zoom: number; x: number; y: number },
): string {
  const rename = (o: Record<string, unknown>) =>
    Object.fromEntries(
      Object.entries(o)
        .filter(([k]) => k !== 'source')
        .map(([k, v]) => [map[k] ?? k, v]),
    );
  return JSON.stringify({
    nodes: nodes.map((n) => rename(n)),
    ...(view ? { view } : {}),
  });
}
export function diagramImportModel(
  json: string,
  map: Record<string, string> = {},
): { nodes: BoundNode[]; view?: { zoom: number; x: number; y: number } } {
  const inv = Object.fromEntries(Object.entries(map).map(([k, v]) => [v, k]));
  const d = JSON.parse(json) as {
    nodes: Record<string, unknown>[];
    view?: { zoom: number; x: number; y: number };
  };
  return {
    nodes: d.nodes.map(
      (n) =>
        Object.fromEntries(
          Object.entries(n).map(([k, v]) => [inv[k] ?? k, v]),
        ) as BoundNode,
    ),
    view: d.view,
  };
}
/** F25 which viewport regions still need loading (tile grid). */
export class DiagramViewportLoader {
  private loaded = new Set<string>();
  constructor(private readonly tile = 1000) {}
  missing(v: {
    x: number;
    y: number;
    width: number;
    height: number;
  }): { x: number; y: number; width: number; height: number }[] {
    const out: { x: number; y: number; width: number; height: number }[] = [];
    for (
      let tx = Math.floor(v.x / this.tile);
      tx <= Math.floor((v.x + v.width) / this.tile);
      tx++
    )
      for (
        let ty = Math.floor(v.y / this.tile);
        ty <= Math.floor((v.y + v.height) / this.tile);
        ty++
      )
        if (!this.loaded.has(`${tx},${ty}`))
          out.push({
            x: tx * this.tile,
            y: ty * this.tile,
            width: this.tile,
            height: this.tile,
          });
    return out;
  }
  markLoaded(r: { x: number; y: number }) {
    this.loaded.add(
      `${Math.floor(r.x / this.tile)},${Math.floor(r.y / this.tile)}`,
    );
  }
}

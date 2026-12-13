/** Real-time collaboration building blocks (DIAG-A26). */
export interface DiagramOp {
  id: string;
  user: string;
  type: 'add' | 'remove' | 'update';
  target: string;
  patch?: Record<string, unknown>;
  schemaVersion: number;
  ts: number;
  seq?: number;
}
export type DiagramOpListener = (op: DiagramOp) => void;

/** F01, F02 observable local operation stream; disabled without a provider. */
export class DiagramCollab {
  private subs = new Set<DiagramOpListener>();
  version = 0;
  readonly log: DiagramOp[] = [];
  private n = 0;
  constructor(
    readonly user: string,
    private readonly o: {
      enabled?: boolean;
      schemaVersion?: number;
      now?: () => number;
    } = {},
  ) {}
  get enabled() {
    return this.o.enabled !== false;
  }
  subscribe(fn: DiagramOpListener) {
    this.subs.add(fn);
    return () => this.subs.delete(fn);
  }
  local(
    type: DiagramOp['type'],
    target: string,
    patch?: Record<string, unknown>,
  ): DiagramOp | null {
    if (!this.enabled) return null;
    const op: DiagramOp = {
      id: `${this.user}-${++this.n}`,
      user: this.user,
      type,
      target,
      patch,
      schemaVersion: this.o.schemaVersion ?? 1,
      ts: (this.o.now ?? Date.now)(),
      seq: ++this.version,
    };
    this.log.push(op);
    this.subs.forEach((s) => s(op));
    return op;
  }
}
/** F03, F04 apply remote operations to a model after migration; duplicates by id are ignored. */
export type DiagramMigrators = Record<number, (op: DiagramOp) => DiagramOp>;
export function diagramMigrateOp(
  op: DiagramOp,
  migrators: DiagramMigrators,
  target: number,
): DiagramOp | null {
  let o = op;
  while (o.schemaVersion < target) {
    const m = migrators[o.schemaVersion];
    if (!m) return null;
    o = { ...m(o), schemaVersion: o.schemaVersion + 1 };
  }
  return o.schemaVersion > target ? null : o;
}
export class DiagramRemoteApplier {
  private seen = new Set<string>();
  constructor(
    private readonly model: Map<string, Record<string, unknown>>,
    private readonly o: {
      schemaVersion?: number;
      migrators?: DiagramMigrators;
      onReject?: (op: DiagramOp, why: string) => void;
    } = {},
  ) {}
  apply(ops: readonly DiagramOp[]): number {
    let n = 0;
    for (const raw of ops) {
      if (this.seen.has(raw.id)) continue;
      const op = diagramMigrateOp(
        raw,
        this.o.migrators ?? {},
        this.o.schemaVersion ?? 1,
      );
      if (!op) {
        this.o.onReject?.(raw, 'unsupported-schema');
        continue;
      }
      this.seen.add(raw.id);
      if (op.type === 'add') this.model.set(op.target, { ...op.patch });
      else if (op.type === 'remove') this.model.delete(op.target);
      else if (this.model.has(op.target))
        this.model.set(op.target, {
          ...this.model.get(op.target),
          ...op.patch,
        });
      n++;
    }
    return n;
  }
}
/** F05 transport adapter contract with an in-memory hub (stands in for BroadcastChannel). */
export interface DiagramTransport {
  connect(): void;
  close(): void;
  send(msg: unknown): void;
  onMessage(fn: (msg: unknown) => void): void;
  readonly connected: boolean;
}
export class DiagramMemoryHub {
  private peers = new Set<DiagramMemoryTransport>();
  join(t: DiagramMemoryTransport) {
    this.peers.add(t);
  }
  leave(t: DiagramMemoryTransport) {
    this.peers.delete(t);
  }
  broadcast(from: DiagramMemoryTransport, msg: unknown) {
    for (const p of this.peers) if (p !== from && p.connected) p.deliver(msg);
  }
}
export class DiagramMemoryTransport implements DiagramTransport {
  connected = false;
  private handler: (m: unknown) => void = () => {};
  constructor(private readonly hub: DiagramMemoryHub) {}
  connect() {
    this.connected = true;
    this.hub.join(this);
  }
  close() {
    this.connected = false;
    this.hub.leave(this);
  }
  send(msg: unknown) {
    if (this.connected)
      this.hub.broadcast(this, JSON.parse(JSON.stringify(msg)));
  }
  onMessage(fn: (m: unknown) => void) {
    this.handler = fn;
  }
  deliver(m: unknown) {
    this.handler(m);
  }
}
/** F06-F09 presence. */
export interface DiagramPresence {
  user: string;
  name: string;
  color: string;
  initials: string;
  idle?: boolean;
  cursor?: { x: number; y: number };
  selection?: string[];
  viewport?: { x: number; y: number; width: number; height: number };
}
export class DiagramAwareness {
  private peers = new Map<string, DiagramPresence>();
  update(p: DiagramPresence) {
    this.peers.set(p.user, { ...this.peers.get(p.user), ...p });
  }
  leave(user: string) {
    this.peers.delete(user);
  }
  get all() {
    return [...this.peers.values()];
  }
  /** F07 cursors in screen space for the local view. */
  cursors(view: { x: number; y: number; zoom: number }) {
    return this.all
      .filter((p) => p.cursor)
      .map((p) => ({
        user: p.user,
        label: p.name,
        x: p.cursor!.x * view.zoom + view.x,
        y: p.cursor!.y * view.zoom + view.y,
      }));
  }
  /** F08 outlines for remote selections. */
  outlines(self: string) {
    return this.all
      .filter((p) => p.user !== self)
      .flatMap((p) =>
        (p.selection ?? []).map((id) => ({
          id,
          user: p.user,
          name: p.name,
          color: p.color,
        })),
      );
  }
  /** F09 follow a participant's viewport. */
  follow(user: string) {
    return this.peers.get(user)?.viewport ?? null;
  }
}
/** F10, F11 offline queue and resync. */
export class DiagramOfflineQueue {
  private q: DiagramOp[] = [];
  online = true;
  constructor(private readonly send: (op: DiagramOp) => void) {}
  push(op: DiagramOp) {
    if (this.online) this.send(op);
    else this.q.push(op);
  }
  setOnline(on: boolean) {
    this.online = on;
    if (on) {
      const pending = this.q;
      this.q = [];
      pending.forEach((o) => this.send(o));
    }
  }
  get pending() {
    return this.q.length;
  }
}
export function diagramResyncPlan(
  local: number,
  remote: number,
  retained: number,
): { mode: 'none' | 'delta' | 'snapshot'; from?: number } {
  if (local >= remote) return { mode: 'none' };
  return remote - local <= retained
    ? { mode: 'delta', from: local }
    : { mode: 'snapshot' };
}
/** F12 inverse of a local operation, rebased over later remote changes to other fields. */
export function diagramInverseOp(
  op: DiagramOp,
  before: Record<string, unknown> | undefined,
  later: readonly DiagramOp[],
): DiagramOp | null {
  if (op.type === 'add')
    return { ...op, id: `${op.id}-undo`, type: 'remove', patch: undefined };
  if (op.type === 'remove')
    return { ...op, id: `${op.id}-undo`, type: 'add', patch: before };
  const touched = new Set(
    later
      .filter((l) => l.target === op.target && l.user !== op.user)
      .flatMap((l) => Object.keys(l.patch ?? {})),
  );
  const patch = Object.fromEntries(
    Object.keys(op.patch ?? {})
      .filter((k) => !touched.has(k))
      .map((k) => [k, before?.[k]]),
  );
  return Object.keys(patch).length
    ? { ...op, id: `${op.id}-undo`, patch }
    : null;
}
/** F13 CRDT adapter contract and a last-writer-wins map implementation. */
export interface DiagramCrdtAdapter {
  set(
    key: string,
    field: string,
    value: unknown,
    clock: number,
    actor: string,
  ): void;
  get(key: string): Record<string, unknown>;
  merge(other: DiagramCrdtAdapter): void;
  state(): Record<string, Record<string, { v: unknown; c: number; a: string }>>;
}
export class DiagramLwwMap implements DiagramCrdtAdapter {
  private m: Record<
    string,
    Record<string, { v: unknown; c: number; a: string }>
  > = {};
  set(
    key: string,
    field: string,
    value: unknown,
    clock: number,
    actor: string,
  ) {
    const cur = this.m[key]?.[field];
    if (!cur || clock > cur.c || (clock === cur.c && actor > cur.a))
      (this.m[key] ??= {})[field] = { v: value, c: clock, a: actor };
  }
  get(key: string) {
    return Object.fromEntries(
      Object.entries(this.m[key] ?? {})
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([f, x]) => [f, x.v]),
    );
  }
  merge(other: DiagramCrdtAdapter) {
    for (const [k, fields] of Object.entries(other.state()))
      for (const [f, x] of Object.entries(fields))
        this.set(k, f, x.v, x.c, x.a);
  }
  state() {
    return this.m;
  }
}
/** F14 OT: transform a pending operation over a concurrent one. */
export function diagramTransformOp(
  a: DiagramOp,
  against: DiagramOp,
): DiagramOp | null {
  if (a.target !== against.target) return a;
  if (against.type === 'remove') return null;
  if (a.type === 'update' && against.type === 'update') {
    const patch = Object.fromEntries(
      Object.entries(a.patch ?? {}).filter(
        ([k]) => !(k in (against.patch ?? {})) || a.ts > against.ts,
      ),
    );
    return Object.keys(patch).length ? { ...a, patch } : null;
  }
  return a;
}
export const diagramComposeOps = (
  a: DiagramOp,
  b: DiagramOp,
): DiagramOp | null =>
  a.target === b.target && a.type === 'update' && b.type === 'update'
    ? { ...b, patch: { ...a.patch, ...b.patch } }
    : null;
/** F15, F16 conflict policies. */
export type DiagramConflictPolicy =
  'last-writer-wins' | 'first-writer-wins' | 'merge-fields' | 'manual';
export function diagramResolveConflict(
  a: DiagramOp,
  b: DiagramOp,
  policy: DiagramConflictPolicy,
) {
  const conflicts = Object.keys(a.patch ?? {}).filter(
    (k) => b.patch && k in b.patch,
  );
  if (!conflicts.length)
    return { conflicts, result: { ...a.patch, ...b.patch }, pending: false };
  if (policy === 'manual')
    return {
      conflicts,
      result: null,
      pending: true,
      options: Object.fromEntries(
        conflicts.map((k) => [k, [a.patch?.[k], b.patch?.[k]]]),
      ),
    };
  const winner =
    policy === 'first-writer-wins'
      ? a.ts <= b.ts
        ? a
        : b
      : a.ts >= b.ts
        ? a
        : b;
  return {
    conflicts,
    result:
      policy === 'merge-fields'
        ? { ...a.patch, ...b.patch }
        : {
            ...a.patch,
            ...b.patch,
            ...Object.fromEntries(conflicts.map((k) => [k, winner.patch?.[k]])),
          },
    pending: false,
  };
}
/** F17 advisory locks. */
export class DiagramLocks {
  private locks = new Map<string, { user: string; at: number }>();
  constructor(
    private readonly ttlMs = 30000,
    private readonly now: () => number = Date.now,
  ) {}
  acquire(id: string, user: string) {
    const l = this.locks.get(id);
    if (l && l.user !== user && this.now() - l.at < this.ttlMs) return false;
    this.locks.set(id, { user, at: this.now() });
    return true;
  }
  release(id: string, user: string) {
    if (this.locks.get(id)?.user === user) this.locks.delete(id);
  }
  holder(id: string) {
    const l = this.locks.get(id);
    return l && this.now() - l.at < this.ttlMs ? l.user : null;
  }
}
/** F18-F20 comment threads. */
export interface DiagramThread {
  id: string;
  anchor: { element?: string; point?: { x: number; y: number } };
  comments: { id: string; user: string; text: string; edited?: boolean }[];
  resolved: boolean;
  orphaned?: boolean;
}
export const diagramThreads = {
  add: (
    t: readonly DiagramThread[],
    anchor: DiagramThread['anchor'],
    user: string,
    text: string,
  ): DiagramThread[] => [
    ...t,
    {
      id: `t${t.length + 1}`,
      anchor,
      comments: [{ id: 'c1', user, text }],
      resolved: false,
    },
  ],
  reply: (
    t: readonly DiagramThread[],
    id: string,
    user: string,
    text: string,
  ) =>
    t.map((x) =>
      x.id === id
        ? {
            ...x,
            comments: [
              ...x.comments,
              { id: `c${x.comments.length + 1}`, user, text },
            ],
          }
        : x,
    ),
  edit: (
    t: readonly DiagramThread[],
    id: string,
    cid: string,
    user: string,
    text: string,
  ) =>
    t.map((x) =>
      x.id === id
        ? {
            ...x,
            comments: x.comments.map((c) =>
              c.id === cid && c.user === user
                ? { ...c, text, edited: true }
                : c,
            ),
          }
        : x,
    ),
  resolve: (t: readonly DiagramThread[], id: string, resolved: boolean) =>
    t.map((x) => (x.id === id ? { ...x, resolved } : x)),
  visible: (t: readonly DiagramThread[], showResolved: boolean) =>
    t.filter((x) => showResolved || !x.resolved),
  /** F20 threads of a deleted element keep their last position as orphans. */
  orphan: (
    t: readonly DiagramThread[],
    element: string,
    last: { x: number; y: number },
  ) =>
    t.map((x) =>
      x.anchor.element === element
        ? { ...x, anchor: { point: last }, orphaned: true }
        : x,
    ),
};
/** F21, F22 roles and incoming-op validation. */
export type DiagramRole = 'viewer' | 'commenter' | 'editor' | 'owner';
export const diagramRoleCan = (
  role: DiagramRole,
  action: 'view' | 'comment' | 'edit' | 'manage',
) =>
  ({
    viewer: ['view'],
    commenter: ['view', 'comment'],
    editor: ['view', 'comment', 'edit'],
    owner: ['view', 'comment', 'edit', 'manage'],
  })[role].includes(action);
export function diagramValidateIncoming(
  op: DiagramOp,
  ctx: {
    role: DiagramRole;
    schemaVersion: number;
    maxPatchBytes?: number;
    hook?: (op: DiagramOp) => DiagramOp | false;
  },
): { ok: true; op: DiagramOp } | { ok: false; reason: string } {
  if (!diagramRoleCan(ctx.role, 'edit'))
    return { ok: false, reason: 'forbidden' };
  if (op.schemaVersion > ctx.schemaVersion)
    return { ok: false, reason: 'schema' };
  if (JSON.stringify(op.patch ?? {}).length > (ctx.maxPatchBytes ?? 10000))
    return { ok: false, reason: 'too-large' };
  const r = ctx.hook ? ctx.hook(op) : op;
  return r === false
    ? { ok: false, reason: 'rejected-by-host' }
    : { ok: true, op: r };
}
/** F23 timeline replay. */
export function diagramReplayAt(
  ops: readonly DiagramOp[],
  index: number,
): { model: Map<string, Record<string, unknown>>; lastBy: string | null } {
  const model = new Map<string, Record<string, unknown>>();
  new DiagramRemoteApplier(model).apply(ops.slice(0, Math.max(0, index)));
  return { model, lastBy: ops[Math.min(ops.length, index) - 1]?.user ?? null };
}
/** F24 batching and throttling windows with live metrics. */
export class DiagramOpBatcher {
  private buf: DiagramOp[] = [];
  private last = -Infinity;
  sent = 0;
  batches = 0;
  constructor(
    private readonly flushFn: (ops: DiagramOp[]) => void,
    private readonly windowMs = 50,
    private readonly now: () => number = Date.now,
  ) {}
  add(op: DiagramOp) {
    this.buf.push(op);
    if (this.now() - this.last >= this.windowMs) this.flush();
  }
  flush() {
    if (!this.buf.length) return;
    const out = this.buf;
    this.buf = [];
    this.last = this.now();
    this.sent += out.length;
    this.batches++;
    this.flushFn(out);
  }
  get metrics() {
    return {
      sent: this.sent,
      batches: this.batches,
      buffered: this.buf.length,
    };
  }
}
/** F25 rate-limited screen-reader summaries. */
export class DiagramRemoteAnnouncer {
  private lastAt = -Infinity;
  private pending: string[] = [];
  constructor(
    private readonly minGapMs = 2000,
    private readonly now: () => number = Date.now,
    private readonly verbosity: 'off' | 'summary' | 'all' = 'summary',
  ) {}
  note(user: string, verb: string, what: string): string | null {
    if (this.verbosity === 'off') return null;
    this.pending.push(`${user} ${verb} ${what}`);
    if (this.now() - this.lastAt < this.minGapMs) return null;
    this.lastAt = this.now();
    const msgs = this.pending;
    this.pending = [];
    return this.verbosity === 'all' || msgs.length === 1
      ? msgs.join('. ')
      : `${msgs.length} changes by collaborators`;
  }
}
/** F26 deterministic simulation: peers, latency, duplication and reordering; reports convergence. */
export function diagramSimulate(
  peers: number,
  editsPerPeer: number,
  o: { seed?: number; duplicate?: number; reorder?: boolean } = {},
) {
  let s = o.seed ?? 1;
  const rnd = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const states = Array.from({ length: peers }, () => new DiagramLwwMap());
  const all: { f: string; v: number; c: number; a: string }[] = [];
  for (let p = 0; p < peers; p++)
    for (let e = 0; e < editsPerPeer; e++) {
      const op = {
        f: `f${Math.floor(rnd() * 3)}`,
        v: Math.floor(rnd() * 100),
        c: e + 1,
        a: `p${p}`,
      };
      all.push(op);
      states[p]!.set('n', op.f, op.v, op.c, op.a);
    }
  for (let p = 0; p < peers; p++) {
    let feed = [...all];
    if (o.reorder) feed = feed.sort(() => rnd() - 0.5);
    if (o.duplicate)
      feed = [...feed, ...feed.slice(0, Math.floor(feed.length * o.duplicate))];
    for (const op of feed) states[p]!.set('n', op.f, op.v, op.c, op.a);
  }
  const first = JSON.stringify(states[0]!.get('n'));
  return {
    converged: states.every((x) => JSON.stringify(x.get('n')) === first),
    ops: all.length,
    result: states[0]!.get('n'),
  };
}
/** F27 end-to-end encryption hooks around payloads. */
export function diagramSecureChannel(
  encode: (s: string) => string,
  decode: (s: string) => string,
) {
  return {
    seal: (payload: unknown) => encode(JSON.stringify(payload)),
    open: <T>(s: string): T => JSON.parse(decode(s)) as T,
  };
}

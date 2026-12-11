/** Test support: ids, seeds, clocks, harness model, snapshots, generators, invariants (DIAG-A29). */
type Box = { id: string; x: number; y: number; width: number; height: number };
type Pt = { x: number; y: number };

/** F01, F02 stable test ids with prefix or resolver. */
export function diagramTestId(
  kind: 'node' | 'edge' | 'port' | 'label' | 'group',
  id: string,
  o: { prefix?: string; resolver?: (kind: string, id: string) => string } = {},
) {
  return o.resolver
    ? o.resolver(kind, id)
    : `${o.prefix ?? 'wd'}-${kind}-${id}`;
}
/** F03 seeded PRNG so layouts are repeatable. */
export function diagramSeededRandom(seed: number) {
  let s = seed >>> 0;
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
}
export function diagramSeededLayout(
  ids: readonly string[],
  seed: number,
  size = 1000,
): Record<string, Pt> {
  const r = diagramSeededRandom(seed);
  return Object.fromEntries(
    ids.map((id) => [
      id,
      { x: Math.round(r() * size), y: Math.round(r() * size) },
    ]),
  );
}
/** F04 test mode removes transitions. */
export const diagramTestMotion = (testMode: boolean, durationMs = 300) => ({
  durationMs: testMode ? 0 : durationMs,
  inertia: !testMode,
  animations: !testMode,
});
/** F05 injectable clock with manual advance. */
export class DiagramFakeClock {
  private t = 0;
  private timers: { at: number; fn: () => void; id: number }[] = [];
  private n = 0;
  now = () => this.t;
  setTimeout(fn: () => void, ms: number) {
    const id = ++this.n;
    this.timers.push({ at: this.t + ms, fn, id });
    return id;
  }
  clearTimeout(id: number) {
    this.timers = this.timers.filter((x) => x.id !== id);
  }
  advance(ms: number) {
    const end = this.t + ms;
    for (;;) {
      const next = this.timers
        .filter((x) => x.at <= end)
        .sort((a, b) => a.at - b.at)[0];
      if (!next) break;
      this.t = next.at;
      this.timers = this.timers.filter((x) => x !== next);
      next.fn();
    }
    this.t = end;
  }
}
/** F06 settle tracker: resolves when every pending task is done. */
export class DiagramSettled {
  private pending = 0;
  private waiters: (() => void)[] = [];
  private listeners: (() => void)[] = [];
  begin() {
    this.pending++;
  }
  end() {
    this.pending = Math.max(0, this.pending - 1);
    if (!this.pending) {
      this.waiters.splice(0).forEach((w) => w());
      this.listeners.forEach((l) => l());
    }
  }
  onSettled(fn: () => void) {
    this.listeners.push(fn);
  }
  whenSettled() {
    return this.pending
      ? new Promise<void>((r) => this.waiters.push(r))
      : Promise.resolve();
  }
}
/** F07, F08 harness queries and gesture plans. */
export interface HarnessNode extends Box {
  label?: string;
  testId?: string;
  selected?: boolean;
}
export class DiagramHarnessModel {
  constructor(
    private readonly nodes: HarnessNode[],
    private readonly edges: { id: string; from: string; to: string }[] = [],
  ) {}
  find(q: { id?: string; label?: string; testId?: string }) {
    return (
      this.nodes.find(
        (n) =>
          (q.id && n.id === q.id) ||
          (q.label && n.label === q.label) ||
          (q.testId && n.testId === q.testId),
      ) ?? null
    );
  }
  state(id: string) {
    const n = this.find({ id });
    return n
      ? {
          id,
          selected: !!n.selected,
          box: { x: n.x, y: n.y, width: n.width, height: n.height },
          degree: this.edges.filter((e) => e.from === id || e.to === id).length,
        }
      : null;
  }
  /** Semantic gesture to a realistic pointer sequence. */
  dragPlan(id: string, dx: number, dy: number, steps = 3) {
    const n = this.find({ id });
    if (!n) return [];
    const c = { x: n.x + n.width / 2, y: n.y + n.height / 2 };
    return [
      { type: 'pointerdown', ...c },
      ...Array.from({ length: steps }, (_, i) => ({
        type: 'pointermove',
        x: c.x + (dx * (i + 1)) / steps,
        y: c.y + (dy * (i + 1)) / steps,
      })),
      { type: 'pointerup', x: c.x + dx, y: c.y + dy },
    ];
  }
  connectPlan(a: string, b: string) {
    const A = this.find({ id: a }),
      B = this.find({ id: b });
    return A && B
      ? [
          { type: 'pointerdown', x: A.x + A.width, y: A.y + A.height / 2 },
          { type: 'pointermove', x: B.x, y: B.y + B.height / 2 },
          { type: 'pointerup', x: B.x, y: B.y + B.height / 2 },
        ]
      : [];
  }
}
/** F09 stable snapshot: sorted keys and collections, rounded coordinates. */
export function diagramStableSnapshot(
  model: { nodes: Record<string, unknown>[]; edges: Record<string, unknown>[] },
  digits = 1,
): string {
  const round = (v: unknown): unknown =>
    typeof v === 'number'
      ? Math.round(v * 10 ** digits) / 10 ** digits
      : Array.isArray(v)
        ? v.map(round)
        : v && typeof v === 'object'
          ? Object.fromEntries(
              Object.entries(v)
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([k, x]) => [k, round(x)]),
            )
          : v;
  const byId = (a: Record<string, unknown>, b: Record<string, unknown>) =>
    String(a.id).localeCompare(String(b.id));
  return JSON.stringify(
    round({
      edges: [...model.edges].sort(byId),
      nodes: [...model.nodes].sort(byId),
    }),
    null,
    2,
  );
}
/** F10 reproducible render settings. */
export const DIAGRAM_REPRODUCIBLE_RENDER = {
  devicePixelRatio: 1,
  fontFamily: 'bundled-fallback',
  caret: false,
  focusBlink: false,
  animations: false,
  viewport: { width: 1024, height: 768 },
} as const;
/** F11 image diff with tolerance over RGBA arrays. */
export function diagramImageDiff(
  a: ArrayLike<number>,
  b: ArrayLike<number>,
  tolerance = 0,
) {
  if (a.length !== b.length)
    return { equal: false, differing: -1, ratio: 1, mask: [] as number[] };
  const mask: number[] = [];
  let diff = 0;
  for (let i = 0; i < a.length; i += 4) {
    const d = Math.max(
      Math.abs(a[i]! - b[i]!),
      Math.abs(a[i + 1]! - b[i + 1]!),
      Math.abs(a[i + 2]! - b[i + 2]!),
      Math.abs(a[i + 3]! - b[i + 3]!),
    );
    const bad = d > tolerance;
    if (bad) diff++;
    mask.push(bad ? 1 : 0);
  }
  return {
    equal: diff === 0,
    differing: diff,
    ratio: diff / (a.length / 4 || 1),
    mask,
  };
}
/** F12 own accessibility checks. */
export function diagramA11yAudit(
  items: readonly {
    id: string;
    name?: string;
    focusable?: boolean;
    reachable?: boolean;
    contrast?: number;
  }[],
  minContrast = 4.5,
  external: ((i: { id: string }) => string | null)[] = [],
) {
  const issues: { id: string; rule: string }[] = [];
  const seen = new Set<string>();
  for (const i of items) {
    if (!i.name) issues.push({ id: i.id, rule: 'missing-name' });
    if (i.focusable && i.reachable === false)
      issues.push({ id: i.id, rule: 'unreachable-focusable' });
    if (i.contrast !== undefined && i.contrast < minContrast)
      issues.push({ id: i.id, rule: 'low-contrast' });
    if (seen.has(i.id)) issues.push({ id: i.id, rule: 'duplicate-id' });
    seen.add(i.id);
    for (const r of external) {
      const m = r(i);
      if (m) issues.push({ id: i.id, rule: m });
    }
  }
  return { issues, passed: issues.length === 0 };
}
/** F13 keyboard command map executed against a handler. */
export const DIAGRAM_KEY_COMMANDS: Record<string, string> = {
  ArrowRight: 'focus-next-connected',
  Enter: 'edit-label',
  Delete: 'delete-selection',
  'Ctrl+ArrowRight': 'move-selection-right',
  Escape: 'clear-selection',
  ' ': 'toggle-selection',
};
export function diagramRunKeyCommands(
  handler: (key: string) => string | null,
  map: Record<string, string> = DIAGRAM_KEY_COMMANDS,
) {
  return Object.entries(map).map(([key, expected]) => {
    const got = handler(key);
    return { key, expected, got, ok: got === expected };
  });
}
/** F14, F15 announcement and event recorders with sequence matchers. */
export class DiagramEventRecorder {
  readonly events: {
    name: string;
    payload: unknown;
    politeness?: 'polite' | 'assertive';
  }[] = [];
  record(name: string, payload?: unknown, politeness?: 'polite' | 'assertive') {
    this.events.push({ name, payload, politeness });
  }
  get names() {
    return this.events.map((e) => e.name);
  }
  /** True when `seq` appears in order (not necessarily adjacent). */
  sawSequence(seq: readonly string[]) {
    let i = 0;
    for (const n of this.names) if (n === seq[i]) i++;
    return i === seq.length;
  }
  announcements() {
    return this.events
      .filter((e) => e.politeness)
      .map((e) => ({ text: String(e.payload), politeness: e.politeness }));
  }
}
/** F16 record user interactions as a semantic script. */
export class DiagramScriptRecorder {
  steps: { step: string; args: unknown[] }[] = [];
  add(
    step: 'dragNode' | 'connectPorts' | 'pan' | 'zoomTo' | 'select',
    ...args: unknown[]
  ) {
    this.steps.push({ step, args });
  }
  toScript(name = 'recorded') {
    return `test('${name}', async () => {\n${this.steps.map((s) => `  await harness.${s.step}(${s.args.map((a) => JSON.stringify(a)).join(', ')});`).join('\n')}\n});`;
  }
}
/** F17 layout invariants. */
export function diagramLayoutInvariants(
  nodes: readonly Box[],
  edges: readonly { from: Pt; to: Pt }[] = [],
  viewport?: { width: number; height: number },
) {
  const overlaps: [string, string][] = [];
  for (let i = 0; i < nodes.length; i++)
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i]!,
        b = nodes[j]!;
      if (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
      )
        overlaps.push([a.id, b.id]);
    }
  const ccw = (a: Pt, b: Pt, c: Pt) =>
    (c.y - a.y) * (b.x - a.x) > (b.y - a.y) * (c.x - a.x);
  let crossings = 0;
  for (let i = 0; i < edges.length; i++)
    for (let j = i + 1; j < edges.length; j++) {
      const e = edges[i]!,
        f = edges[j]!;
      if (
        ccw(e.from, f.from, f.to) !== ccw(e.to, f.from, f.to) &&
        ccw(e.from, e.to, f.from) !== ccw(e.from, e.to, f.to)
      )
        crossings++;
    }
  const outside = viewport
    ? nodes
        .filter(
          (n) =>
            n.x < 0 ||
            n.y < 0 ||
            n.x + n.width > viewport.width ||
            n.y + n.height > viewport.height,
        )
        .map((n) => n.id)
    : [];
  return {
    overlaps,
    crossings,
    outside,
    ok: !overlaps.length && !outside.length,
  };
}
/** F18 deterministic graph generator. */
export function diagramGenerateGraph(
  shape: 'tree' | 'dag' | 'cyclic' | 'dense' | 'disconnected' | 'nested',
  n: number,
  seed = 1,
) {
  const r = diagramSeededRandom(seed);
  const nodes = Array.from({ length: n }, (_, i) => ({
    id: `n${i}`,
    parentId:
      shape === 'nested' && i > 0 ? `n${Math.floor((i - 1) / 2)}` : null,
  }));
  const edges: { id: string; from: string; to: string }[] = [];
  const add = (a: number, b: number) =>
    edges.push({ id: `e${edges.length}`, from: `n${a}`, to: `n${b}` });
  for (let i = 1; i < n; i++) {
    if (shape === 'tree' || shape === 'nested') add(Math.floor((i - 1) / 2), i);
    else if (shape === 'dag') {
      add(Math.floor(r() * i), i);
      if (i > 2 && r() > 0.5) add(Math.floor(r() * i), i);
    } else if (shape === 'cyclic') add(i - 1, i);
    else if (shape === 'dense')
      for (let j = 0; j < i; j++)
        if (r() > 0.4) add(j, i);
        else if (i % 5) add(i - 1, i);
  }
  if (shape === 'cyclic' && n > 2) add(n - 1, 0);
  return { nodes, edges };
}
/** F19 benchmark budgets. */
export function diagramCheckBudgets(
  measured: Record<string, number>,
  budgets: Record<string, number>,
) {
  const failures = Object.entries(budgets)
    .filter(([k, b]) => (measured[k] ?? Infinity) > b)
    .map(([k, b]) => ({ metric: k, budget: b, measured: measured[k] }));
  return { ok: !failures.length, failures };
}
/** F20, F21 environment and capability report. */
export function diagramEnvReport(env: {
  userAgent?: string;
  features?: Record<string, boolean>;
  pointer?: 'fine' | 'coarse';
}) {
  const features = env.features ?? {};
  const required = ['ResizeObserver', 'Intl.Segmenter', 'CSS.supports'];
  const missing = required.filter((f) => !features[f]);
  return {
    supported: !missing.length,
    missing,
    pointer: env.pointer ?? 'fine',
    engine: /Firefox/.test(env.userAgent ?? '')
      ? 'gecko'
      : /Chrome|Edg/.test(env.userAgent ?? '')
        ? 'blink'
        : /Safari/.test(env.userAgent ?? '')
          ? 'webkit'
          : 'unknown',
  };
}
export const diagramModalityProfile = (
  m: 'mouse' | 'touch' | 'pen' | 'coarse' | 'keyboard',
) =>
  ({
    mouse: { hit: 8, gestures: ['click', 'drag'] },
    touch: { hit: 24, gestures: ['tap', 'long-press', 'pinch'] },
    pen: { hit: 12, gestures: ['tap', 'drag'] },
    coarse: { hit: 24, gestures: ['tap', 'drag'] },
    keyboard: { hit: 0, gestures: ['key'] },
  })[m];
/** F22, F23 checks for forced colours, RTL, zoom and narrow viewports. */
export function diagramForcedColorsCheck(
  parts: Record<string, { stroke?: string; fill?: string }>,
) {
  const bad = Object.entries(parts)
    .filter(([, p]) => !(p.stroke ?? p.fill)?.startsWith('system.'))
    .map(([k]) => k);
  return { ok: !bad.length, notMapped: bad };
}
export function diagramReflowCheck(
  o: { width: number; zoom: number; dir: 'ltr' | 'rtl' },
  panels: { id: string; minWidth: number }[],
) {
  const eff = o.width / o.zoom;
  return {
    effectiveWidth: eff,
    layout: eff < 600 ? 'stacked' : 'side-by-side',
    hidden: panels.filter((p) => p.minWidth > eff).map((p) => p.id),
    mirrored: o.dir === 'rtl',
  };
}
/** F24 leak tracker for create/destroy cycles. */
export class DiagramResourceTracker {
  private open = new Set<string>();
  acquire(kind: string, id: string) {
    this.open.add(`${kind}:${id}`);
  }
  release(kind: string, id: string) {
    this.open.delete(`${kind}:${id}`);
  }
  get leaks() {
    return [...this.open];
  }
}
/** F25 incoming data validation with a predictable error state. */
export function diagramValidateInput(
  nodes: readonly { id?: unknown; x?: unknown; y?: unknown; type?: unknown }[],
  edges: readonly { from?: unknown; to?: unknown }[],
  knownTypes?: readonly string[],
) {
  const errors: { code: string; at: string }[] = [],
    ids = new Set<string>();
  nodes.forEach((n, i) => {
    if (typeof n.id !== 'string')
      errors.push({ code: 'invalid-id', at: `nodes[${i}]` });
    else {
      if (ids.has(n.id)) errors.push({ code: 'duplicate-id', at: n.id });
      ids.add(n.id);
    }
    if (!Number.isFinite(n.x) || !Number.isFinite(n.y))
      errors.push({ code: 'invalid-coordinates', at: `nodes[${i}]` });
    if (
      knownTypes &&
      n.type !== undefined &&
      !knownTypes.includes(n.type as string)
    )
      errors.push({ code: 'unknown-type', at: `nodes[${i}]` });
  });
  edges.forEach((e, i) => {
    if (!ids.has(e.from as string) || !ids.has(e.to as string))
      errors.push({ code: 'dangling-edge', at: `edges[${i}]` });
  });
  return {
    valid: !errors.length,
    errors,
    state: errors.length ? ('error' as const) : ('ready' as const),
  };
}
/** F26 network guard: records any request attempt. */
export function diagramNetworkGuard(allowed: readonly string[] = []) {
  const attempts: string[] = [];
  return {
    fetch: (url: string) => {
      attempts.push(url);
      if (!allowed.some((a) => url.startsWith(a)))
        throw new Error(`Blocked request to ${url}`);
      return Promise.resolve(url);
    },
    attempts,
    get clean() {
      return attempts.length === 0;
    },
  };
}

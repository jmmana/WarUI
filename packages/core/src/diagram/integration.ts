/** Framework adapter contracts: lifecycle, events, controlled mode, forms, stores, SSR (DIAG-A27). */
export type DiagramLifecycleState =
  'created' | 'mounted' | 'updating' | 'suspended' | 'destroyed';
/** F01, F02 lifecycle contract every adapter maps onto. */
const LC: Record<DiagramLifecycleState, DiagramLifecycleState[]> = {
  created: ['mounted', 'destroyed'],
  mounted: ['updating', 'suspended', 'destroyed'],
  updating: ['mounted', 'destroyed'],
  suspended: ['mounted', 'destroyed'],
  destroyed: [],
};
export class DiagramAdapterLifecycle {
  state: DiagramLifecycleState = 'created';
  readonly history: DiagramLifecycleState[] = ['created'];
  go(next: DiagramLifecycleState) {
    if (!LC[this.state].includes(next)) return false;
    this.state = next;
    this.history.push(next);
    return true;
  }
}
export const DIAGRAM_FRAMEWORK_LIFECYCLE = {
  react: { mounted: 'useEffect', destroyed: 'effect cleanup' },
  angular: { mounted: 'ngAfterViewInit', destroyed: 'ngOnDestroy' },
  vue: { mounted: 'onMounted', destroyed: 'onBeforeUnmount' },
  svelte: { mounted: 'action', destroyed: 'action destroy' },
} as const;
/** F01 factory over a container-like object (no framework). */
export function diagramCreateInstance(
  container: { appendChild?: unknown } | null,
  options: Record<string, unknown> = {},
) {
  if (!container) throw new Error('A container element is required');
  const lc = new DiagramAdapterLifecycle();
  lc.go('mounted');
  const opts = { ...options };
  return {
    options: opts,
    lifecycle: lc,
    update: (o: Record<string, unknown>) => {
      lc.go('updating');
      Object.assign(opts, o);
      lc.go('mounted');
    },
    destroy: () => lc.go('destroyed'),
  };
}
/** F03 attribute to property coercion for the custom element. */
export function diagramAttributeToOption(
  name: string,
  value: string | null,
): [string, unknown] {
  const key = name.replace(/-([a-z])/g, (_m, c: string) => c.toUpperCase());
  if (value === null) return [key, false];
  if (value === '' || value === 'true') return [key, true];
  if (value === 'false') return [key, false];
  return [key, /^-?\d+(\.\d+)?$/.test(value) ? Number(value) : value];
}
/** F04-F08, F09 idiomatic event names per wrapper. */
export function diagramEventName(
  event: string,
  fw: 'web' | 'react' | 'angular' | 'vue' | 'svelte' | 'custom-element',
) {
  const pascal = event[0]!.toUpperCase() + event.slice(1),
    kebab = event.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
  return {
    web: event.toLowerCase(),
    react: `on${pascal}`,
    angular: `(${event})`,
    vue: `@${kebab}`,
    svelte: `on:${event.toLowerCase()}`,
    'custom-element': `war-${kebab}`,
  }[fw];
}
export const diagramEventMatrix = (events: readonly string[]) =>
  Object.fromEntries(
    events.map((e) => [
      e,
      Object.fromEntries(
        (
          [
            'web',
            'react',
            'angular',
            'vue',
            'svelte',
            'custom-element',
          ] as const
        ).map((f) => [f, diagramEventName(e, f)]),
      ),
    ]),
  );
/** F05 external store with subscribe for useSyncExternalStore-style hooks. */
export class DiagramExternalStore<T> {
  private subs = new Set<() => void>();
  constructor(private value: T) {}
  getSnapshot = () => this.value;
  subscribe = (fn: () => void) => {
    this.subs.add(fn);
    return () => {
      this.subs.delete(fn);
    };
  };
  set(next: T) {
    if (Object.is(next, this.value)) return;
    this.value = next;
    this.subs.forEach((s) => s());
  }
  select<S>(pick: (v: T) => S) {
    return { getSnapshot: () => pick(this.value), subscribe: this.subscribe };
  }
}
/** F07 unwrap reactive proxies to plain data before reaching the core. */
export const diagramUnwrap = <T>(v: T): T =>
  v === undefined ? v : (JSON.parse(JSON.stringify(v)) as T);
/** F10 content template slot descriptor: the core manages position and size. */
export function diagramNodeSlot(
  node: { id: string; x: number; y: number; width: number; height: number },
  render: (n: { id: string }) => string,
) {
  return {
    id: node.id,
    box: { x: node.x, y: node.y, width: node.width, height: node.height },
    content: render(node),
  };
}
/** F11, F12 server safety and static SVG snapshot. */
export const diagramIsServer = (
  g: { window?: unknown; document?: unknown } = globalThis,
) => typeof g.window === 'undefined' || typeof g.document === 'undefined';
export const diagramServerPlaceholder = (w: number, h: number) => ({
  width: w,
  height: h,
  role: 'img',
  hydrate: true,
});
export function diagramStaticSvg(
  nodes: readonly {
    id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    text?: string;
  }[],
  edges: readonly { from: string; to: string }[] = [],
) {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const by = new Map(nodes.map((n) => [n.id, n]));
  const maxX = Math.max(0, ...nodes.map((n) => n.x + n.width)),
    maxY = Math.max(0, ...nodes.map((n) => n.y + n.height));
  const e = edges.flatMap((x) => {
    const a = by.get(x.from),
      b = by.get(x.to);
    return a && b
      ? [
          `<line x1="${a.x + a.width / 2}" y1="${a.y + a.height / 2}" x2="${b.x + b.width / 2}" y2="${b.y + b.height / 2}" class="edge"/>`,
        ]
      : [];
  });
  const n = nodes.map(
    (x) =>
      `<g data-id="${esc(x.id)}"><rect x="${x.x}" y="${x.y}" width="${x.width}" height="${x.height}" class="node"/><text x="${x.x + x.width / 2}" y="${x.y + x.height / 2}">${esc(x.text ?? x.id)}</text></g>`,
  );
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${maxX} ${maxY}" role="img">${e.join('')}${n.join('')}</svg>`;
}
/** F13, F14 explicit module registry with sizes and lazy registration. */
export class DiagramModuleRegistry {
  private mods = new Map<
    string,
    { sizeKb: number; load?: () => Promise<unknown>; loaded: boolean }
  >();
  register(name: string, sizeKb: number, load?: () => Promise<unknown>) {
    this.mods.set(name, { sizeKb, load, loaded: !load });
  }
  async ensure(name: string) {
    const m = this.mods.get(name);
    if (!m) return 'missing';
    if (m.loaded) return 'ready';
    await m.load!();
    m.loaded = true;
    return 'ready';
  }
  status(name: string) {
    const m = this.mods.get(name);
    return m ? (m.loaded ? 'ready' : 'pending') : 'missing';
  }
  budget() {
    return {
      totalKb: [...this.mods.values()].reduce((a, m) => a + m.sizeKb, 0),
      loadedKb: [...this.mods.values()]
        .filter((m) => m.loaded)
        .reduce((a, m) => a + m.sizeKb, 0),
    };
  }
}
/** F15, F18, F20 controlled mode with change sets and forward/inverse patches. */
export interface DiagramChangeSet {
  patches: {
    op: 'add' | 'remove' | 'update';
    id: string;
    value?: Record<string, unknown>;
    inverse?: Record<string, unknown> | null;
  }[];
}
export function diagramDiff(
  prev: readonly { id: string }[],
  next: readonly { id: string }[],
): DiagramChangeSet {
  const p = new Map(prev.map((n) => [n.id, n as Record<string, unknown>])),
    patches: DiagramChangeSet['patches'] = [];
  for (const n of next as unknown as Record<string, unknown>[]) {
    const o = p.get(n.id as string);
    if (!o)
      patches.push({ op: 'add', id: n.id as string, value: n, inverse: null });
    else if (JSON.stringify(o) !== JSON.stringify(n))
      patches.push({ op: 'update', id: n.id as string, value: n, inverse: o });
  }
  for (const [id, o] of p)
    if (!next.some((n) => n.id === id))
      patches.push({ op: 'remove', id, inverse: o });
  return { patches };
}
export function diagramApplyChangeSet<T extends { id: string }>(
  items: readonly T[],
  cs: DiagramChangeSet,
  inverse = false,
): T[] {
  let out = [...items];
  for (const p of inverse ? [...cs.patches].reverse() : cs.patches) {
    const op = inverse
        ? p.op === 'add'
          ? 'remove'
          : p.op === 'remove'
            ? 'add'
            : 'update'
        : p.op,
      val = (inverse ? p.inverse : p.value) as T | null | undefined;
    if (op === 'add' && val) out.push(val);
    else if (op === 'remove') out = out.filter((i) => i.id !== p.id);
    else if (val) out = out.map((i) => (i.id === p.id ? val : i));
  }
  return out;
}
export function diagramReduce<T extends { id: string }>(
  state: { items: T[]; past: DiagramChangeSet[]; future: DiagramChangeSet[] },
  action:
    | { type: 'apply'; cs: DiagramChangeSet }
    | { type: 'undo' }
    | { type: 'redo' },
) {
  if (action.type === 'apply')
    return {
      items: diagramApplyChangeSet(state.items, action.cs),
      past: [...state.past, action.cs],
      future: [],
    };
  if (action.type === 'undo') {
    const cs = state.past[state.past.length - 1];
    return cs
      ? {
          items: diagramApplyChangeSet(state.items, cs, true),
          past: state.past.slice(0, -1),
          future: [cs, ...state.future],
        }
      : state;
  }
  const cs = state.future[0];
  return cs
    ? {
        items: diagramApplyChangeSet(state.items, cs),
        past: [...state.past, cs],
        future: state.future.slice(1),
      }
    : state;
}
/** F16, F17 form control value and validity messages. */
export function diagramFormValue(
  nodes: readonly { id: string }[],
  edges: readonly { from: string; to: string }[],
) {
  return JSON.stringify({ nodes, edges });
}
export function diagramConstraintValidity(
  nodes: readonly { id: string; type?: string }[],
  edges: readonly { from: string; to: string }[],
  rules: { noOrphans?: boolean; exactlyOneStart?: boolean },
) {
  const messages: string[] = [];
  if (rules.noOrphans)
    nodes
      .filter((n) => !edges.some((e) => e.from === n.id || e.to === n.id))
      .forEach((n) => messages.push(`Node ${n.id} is not connected`));
  if (
    rules.exactlyOneStart &&
    nodes.filter((n) => n.type === 'start').length !== 1
  )
    messages.push('Exactly one start node is required');
  return {
    valid: !messages.length,
    customValidity: messages[0] ?? '',
    messages,
    angularErrors: messages.length ? { diagram: messages } : null,
  };
}
/** F19 minimal atomic store compatible with signals, stores and runes. */
export function diagramAtom<T>(initial: T) {
  let v = initial;
  const subs = new Set<(x: T) => void>();
  return {
    get: () => v,
    set: (n: T) => {
      v = n;
      subs.forEach((s) => s(n));
    },
    update: (f: (x: T) => T) => {
      v = f(v);
      subs.forEach((s) => s(v));
    },
    subscribe: (s: (x: T) => void) => {
      subs.add(s);
      s(v);
      return () => {
        subs.delete(s);
      };
    },
  };
}
/** F21 token and part names exposed to every wrapper. */
export const DIAGRAM_CSS_PARTS = [
  'canvas',
  'node',
  'edge',
  'port',
  'label',
  'minimap',
  'toolbar',
] as const;
export const diagramTokenVar = (token: string) =>
  `--war-diagram-${token.replace(/\./g, '-')}`;
/** F22 isolated instance ids. */
export class DiagramInstanceRegistry {
  private n = 0;
  readonly ids: string[] = [];
  create(prefix = 'wd') {
    const id = `${prefix}-${++this.n}`;
    this.ids.push(id);
    return { id, domId: (local: string) => `${id}-${local}` };
  }
}
/** F23 attribute vs property passing guidance for the custom element. */
export const diagramPassingMode = (value: unknown) =>
  typeof value === 'string' ||
  typeof value === 'number' ||
  typeof value === 'boolean'
    ? 'attribute'
    : 'property';
/** F24 generic typed event payload check at runtime. */
export function diagramCheckPayload<T extends Record<string, string>>(
  payload: Record<string, unknown>,
  shape: T,
) {
  const errors = Object.entries(shape)
    .filter(([k, t]) => typeof payload[k] !== t)
    .map(([k, t]) => `${k} must be a ${t}`);
  return { ok: !errors.length, errors };
}
/** F25 overhead budget for wrappers relative to the vanilla core. */
export const diagramOverhead = (
  vanillaMs: number,
  wrapperMs: number,
  budgetPct = 15,
) => {
  const pct = ((wrapperMs - vanillaMs) / (vanillaMs || 1)) * 100;
  return {
    overheadPct: Math.round(pct * 10) / 10,
    withinBudget: pct <= budgetPct,
  };
};
/** F27 context preferences from framework context or DOM. */
export function diagramContextPrefs(
  ctx: { locale?: string; dir?: 'ltr' | 'rtl'; reducedMotion?: boolean },
  dom: { lang?: string; dir?: string; prefersReducedMotion?: boolean } = {},
) {
  const locale = ctx.locale ?? dom.lang ?? 'en';
  return {
    locale,
    dir:
      ctx.dir ??
      (dom.dir === 'rtl' || /^(ar|he|fa|ur)/.test(locale) ? 'rtl' : 'ltr'),
    reducedMotion: ctx.reducedMotion ?? dom.prefersReducedMotion ?? false,
  };
}

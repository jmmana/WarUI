/**
 * Panel / widget definitions and content handling (DASH-A02-F01 to F26).
 * Pure and DOM-free: the component and the docs examples drive these helpers.
 */

import {
  autoPlace,
  constrainSize,
  type SizeConstraints,
} from './layout-normalize.js';

export interface DashboardPanelDefinition extends SizeConstraints {
  id: string;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  type?: string;
  title?: string;
  icon?: string;
  subtitle?: string;
  chrome?: DashboardChrome;
  content?: string;
  contentRef?: string;
  actions?: readonly DashboardHeaderAction[];
  meta?: Readonly<Record<string, unknown>>;
  aria?: Readonly<Record<string, string>>;
  children?: readonly DashboardPanelDefinition[];
}

export type DashboardChrome =
  'card' | 'flat' | 'outlined' | 'borderless' | 'headerless';

export interface DashboardHeaderAction {
  id: string;
  label: string;
  disabled?: boolean;
  overflow?: boolean;
}

/** F01: converts markup attributes (strings) into a definition. */
export function dashboardParsePanelAttrs(
  attrs: Readonly<Record<string, string | null | undefined>>,
): DashboardPanelDefinition {
  const n = (v: string | null | undefined): number | undefined => {
    if (v === null || v === undefined || v.trim() === '') return undefined;
    const x = Number(v);
    return Number.isFinite(x) ? x : undefined;
  };
  const def: DashboardPanelDefinition = {
    id: attrs['panel-id'] ?? attrs['id'] ?? '',
  };
  const map: [keyof DashboardPanelDefinition, string][] = [
    ['x', 'col'],
    ['y', 'row'],
    ['w', 'width'],
    ['h', 'height'],
    ['minW', 'min-width'],
    ['maxW', 'max-width'],
    ['minH', 'min-height'],
    ['maxH', 'max-height'],
  ];
  for (const [key, attr] of map) {
    const v = n(attrs[attr]);
    if (v !== undefined)
      (def as unknown as Record<string, unknown>)[key] =
        key === 'x' || key === 'y' ? v - 1 : v;
  }
  if (attrs['type']) def.type = attrs['type'];
  return def;
}

export interface DashboardDefinitionIssue {
  id: string;
  code:
    | 'missing-id'
    | 'duplicate-id'
    | 'invalid-size'
    | 'out-of-range'
    | 'constrained'
    | 'auto-placed'
    | 'unknown-type';
  message: string;
}

export interface DashboardNormalizedPanel extends SizeConstraints {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  def: DashboardPanelDefinition;
}

export interface DashboardNormalizeOptions {
  columns: number;
  duplicates?: 'rename' | 'reject' | 'first-wins';
  knownTypes?: readonly string[];
}

/** F02, F03, F04, F05, F24: validates definitions and returns placed panels plus a report. */
export function dashboardNormalizeDefinitions(
  defs: readonly DashboardPanelDefinition[],
  options: DashboardNormalizeOptions,
): { panels: DashboardNormalizedPanel[]; issues: DashboardDefinitionIssue[] } {
  const issues: DashboardDefinitionIssue[] = [];
  const seen = new Map<string, number>();
  const accepted: DashboardPanelDefinition[] = [];
  const mode = options.duplicates ?? 'rename';
  defs.forEach((d, index) => {
    let id = d.id;
    if (!id) {
      issues.push({
        id: `#${index}`,
        code: 'missing-id',
        message: `Definition at index ${index} has no id and was skipped.`,
      });
      return;
    }
    if (seen.has(id)) {
      if (mode !== 'rename') {
        issues.push({
          id,
          code: 'duplicate-id',
          message:
            mode === 'reject'
              ? `Duplicate id "${id}" rejected.`
              : `Duplicate id "${id}" ignored, first definition wins.`,
        });
        return;
      }
      let n = (seen.get(id) ?? 1) + 1;
      while (seen.has(`${id}-${n}`)) n++;
      seen.set(id, n);
      const renamed = `${id}-${n}`;
      issues.push({
        id,
        code: 'duplicate-id',
        message: `Duplicate id "${id}" renamed to "${renamed}".`,
      });
      id = renamed;
    }
    seen.set(id, 1);
    accepted.push({ ...d, id });
  });
  for (const d of accepted) {
    if (d.type && options.knownTypes && !options.knownTypes.includes(d.type)) {
      issues.push({
        id: d.id,
        code: 'unknown-type',
        message: `Type "${d.type}" is not registered.`,
      });
    }
  }
  const placedInput = accepted.map((d) => {
    const w =
      Number.isFinite(d.w) && (d.w as number) >= 1
        ? Math.floor(d.w as number)
        : 1;
    const h =
      Number.isFinite(d.h) && (d.h as number) >= 1
        ? Math.floor(d.h as number)
        : 1;
    if (d.w === undefined || d.h === undefined || w !== d.w || h !== d.h) {
      if (d.w !== undefined || d.h !== undefined)
        issues.push({
          id: d.id,
          code: 'invalid-size',
          message: `Size ${String(d.w)}x${String(d.h)} replaced by ${w}x${h}.`,
        });
    }
    const c = constrainSize(
      {
        id: d.id,
        x: 0,
        y: 0,
        w,
        h,
        minW: d.minW,
        maxW: d.maxW,
        minH: d.minH,
        maxH: d.maxH,
      },
      w,
      h,
      options.columns,
      'clamp',
    );
    if (c.violations.length > 0)
      issues.push({
        id: d.id,
        code: 'constrained',
        message: `Size clamped to ${c.w}x${c.h}.`,
      });
    const explicit = d.x !== undefined && d.y !== undefined;
    if (
      explicit &&
      ((d.x as number) < 0 ||
        (d.x as number) + c.w > options.columns ||
        (d.y as number) < 0)
    ) {
      issues.push({
        id: d.id,
        code: 'out-of-range',
        message: `Position ${d.x},${d.y} is outside the ${options.columns}-column grid; auto-placed.`,
      });
      return { id: d.id, w: c.w, h: c.h };
    }
    if (!explicit)
      issues.push({
        id: d.id,
        code: 'auto-placed',
        message: 'No position given; placed automatically.',
      });
    return explicit
      ? { id: d.id, w: c.w, h: c.h, x: d.x as number, y: d.y as number }
      : { id: d.id, w: c.w, h: c.h };
  });
  const placed = autoPlace(placedInput, options.columns, 'dense');
  const byId = new Map(accepted.map((d) => [d.id, d]));
  const panels = placed.map((p) => {
    const def = byId.get(p.id) as DashboardPanelDefinition;
    const out: DashboardNormalizedPanel = {
      id: p.id,
      x: p.x,
      y: p.y,
      w: p.w,
      h: p.h,
      def,
    };
    for (const k of ['minW', 'maxW', 'minH', 'maxH'] as const)
      if (def[k] !== undefined) out[k] = def[k];
    return out;
  });
  return { panels, issues };
}

/** F23: registry of panel types. */
export interface DashboardPanelType {
  name: string;
  defaults?: Partial<DashboardPanelDefinition>;
  render(def: DashboardPanelDefinition): string;
}

export function dashboardCreateTypeRegistry() {
  const types = new Map<string, DashboardPanelType>();
  return {
    register(t: DashboardPanelType): void {
      if (types.has(t.name))
        throw new Error(`Panel type "${t.name}" is already registered.`);
      types.set(t.name, t);
    },
    has: (name: string): boolean => types.has(name),
    names: (): string[] => [...types.keys()].sort(),
    /** Applies the type defaults under the explicit values of the definition. */
    resolve(def: DashboardPanelDefinition): DashboardPanelDefinition {
      const t = def.type ? types.get(def.type) : undefined;
      return t ? { ...t.defaults, ...def } : def;
    },
    render(def: DashboardPanelDefinition): string {
      const t = def.type ? types.get(def.type) : undefined;
      return t ? t.render({ ...t.defaults, ...def }) : (def.content ?? '');
    },
  };
}

/** F16: immutable add, remove and update. */
export function dashboardPanelOps(defs: readonly DashboardPanelDefinition[]) {
  return {
    add: (d: DashboardPanelDefinition): DashboardPanelDefinition[] => {
      if (defs.some((x) => x.id === d.id))
        throw new Error(`Panel "${d.id}" already exists.`);
      return [...defs, d];
    },
    remove: (id: string): DashboardPanelDefinition[] =>
      defs.filter((x) => x.id !== id),
    update: (
      id: string,
      patch: Partial<DashboardPanelDefinition>,
    ): DashboardPanelDefinition[] =>
      defs.map((x) => (x.id === id ? { ...x, ...patch, id } : x)),
    find: (id: string): DashboardPanelDefinition | undefined =>
      defs.find((x) => x.id === id),
  };
}

/** F06: header model; an empty header is hidden. */
export function dashboardHeaderModel(def: DashboardPanelDefinition): {
  visible: boolean;
  title: string;
  icon: string;
  subtitle: string;
} {
  const title = def.title ?? '';
  const icon = def.icon ?? '';
  const subtitle = def.subtitle ?? '';
  return {
    visible:
      def.chrome !== 'headerless' &&
      (title !== '' || icon !== '' || subtitle !== ''),
    title,
    icon,
    subtitle,
  };
}

/** F07: splits actions into visible buttons and an overflow menu. */
export function dashboardSplitActions(
  actions: readonly DashboardHeaderAction[],
  maxVisible: number,
): { visible: DashboardHeaderAction[]; overflow: DashboardHeaderAction[] } {
  const forced = actions.filter((a) => a.overflow);
  const normal = actions.filter((a) => !a.overflow);
  return {
    visible: normal.slice(0, Math.max(0, maxVisible)),
    overflow: [...normal.slice(Math.max(0, maxVisible)), ...forced],
  };
}

/** F08: body overflow policy as a class name suffix. */
export type DashboardOverflow = 'scroll' | 'hidden' | 'visible' | 'auto';
export function dashboardBodyOverflow(
  value: string | undefined,
): DashboardOverflow {
  return value === 'hidden' || value === 'visible' || value === 'auto'
    ? value
    : 'scroll';
}

/** F12: chrome variant to part flags. */
export function dashboardChromeParts(chrome: DashboardChrome | undefined): {
  header: boolean;
  border: boolean;
  elevated: boolean;
  background: boolean;
} {
  switch (chrome ?? 'card') {
    case 'flat':
      return { header: true, border: false, elevated: false, background: true };
    case 'outlined':
      return { header: true, border: true, elevated: false, background: true };
    case 'borderless':
      return {
        header: true,
        border: false,
        elevated: false,
        background: false,
      };
    case 'headerless':
      return { header: false, border: true, elevated: true, background: true };
    default:
      return { header: true, border: true, elevated: true, background: true };
  }
}

/** F10, F11: renders content from a template with {{key}} slots or from a function. */
export type DashboardContentSource =
  string | ((ctx: Readonly<Record<string, unknown>>) => string);
export function dashboardRenderContent(
  source: DashboardContentSource,
  ctx: Readonly<Record<string, unknown>>,
): string {
  if (typeof source === 'function') return source(ctx);
  return source.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_m, key: string) => {
    let cur: unknown = ctx;
    for (const part of key.split('.'))
      cur =
        typeof cur === 'object' && cur !== null
          ? (cur as Record<string, unknown>)[part]
          : undefined;
    return typeof cur === 'string' ||
      typeof cur === 'number' ||
      typeof cur === 'boolean'
      ? String(cur)
      : '';
  });
}

/** F13: runs a loader once, the first time the panel becomes visible. */
export function dashboardLazyGate<T>(load: () => Promise<T>) {
  let promise: Promise<T> | undefined;
  return {
    visible(): Promise<T> {
      promise ??= load();
      return promise;
    },
    get loaded(): boolean {
      return promise !== undefined;
    },
  };
}

/** F14: async content state machine. */
export type DashboardContentState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; data: T }
  | { status: 'empty' }
  | { status: 'error'; error: string };

export async function dashboardLoadContent<T>(
  load: () => Promise<T>,
  onState: (s: DashboardContentState<T>) => void,
  isEmpty: (d: T) => boolean = (d) =>
    d === null || d === undefined || (Array.isArray(d) && d.length === 0),
): Promise<DashboardContentState<T>> {
  onState({ status: 'loading' });
  let final: DashboardContentState<T>;
  try {
    const data = await load();
    final = isEmpty(data) ? { status: 'empty' } : { status: 'ready', data };
  } catch (e) {
    final = {
      status: 'error',
      error: e instanceof Error ? e.message : String(e),
    };
  }
  onState(final);
  return final;
}

/** F15: refresh scheduler with injectable timers; stale results are dropped. */
export interface DashboardTimers {
  setInterval(fn: () => void, ms: number): unknown;
  clearInterval(handle: unknown): void;
}
export function dashboardRefresher(
  refresh: () => Promise<void> | void,
  intervalMs: number,
  timers: DashboardTimers,
) {
  let handle: unknown;
  let running = false;
  const tick = async (): Promise<void> => {
    if (running) return;
    running = true;
    try {
      await refresh();
    } finally {
      running = false;
    }
  };
  return {
    start(): void {
      if (handle === undefined && intervalMs > 0)
        handle = timers.setInterval(() => void tick(), intervalMs);
    },
    stop(): void {
      if (handle !== undefined) timers.clearInterval(handle);
      handle = undefined;
    },
    now: tick,
    get active(): boolean {
      return handle !== undefined;
    },
  };
}

/** F17: resize notifications, only emitted when the size really changed. */
export function dashboardResizeNotifier(
  notify: (id: string, size: { w: number; h: number }) => void,
) {
  const last = new Map<string, string>();
  return (id: string, w: number, h: number): boolean => {
    const key = `${Math.round(w)}x${Math.round(h)}`;
    if (last.get(id) === key) return false;
    last.set(id, key);
    notify(id, { w: Math.round(w), h: Math.round(h) });
    return true;
  };
}

/** F19: lifecycle hooks in a fixed order, hooks run once per transition. */
export type DashboardLifecycleEvent =
  'mount' | 'show' | 'hide' | 'resize' | 'destroy';
export function dashboardLifecycle(
  hooks: Partial<Record<DashboardLifecycleEvent, () => void>>,
) {
  let state: 'new' | 'visible' | 'hidden' | 'destroyed' = 'new';
  const log: DashboardLifecycleEvent[] = [];
  const run = (e: DashboardLifecycleEvent): void => {
    log.push(e);
    hooks[e]?.();
  };
  return {
    mount(): void {
      if (state === 'new') {
        run('mount');
        state = 'hidden';
      }
    },
    show(): void {
      if (state === 'hidden') {
        run('show');
        state = 'visible';
      }
    },
    hide(): void {
      if (state === 'visible') {
        run('hide');
        state = 'hidden';
      }
    },
    resize(): void {
      if (state === 'visible') run('resize');
    },
    destroy(): void {
      if (state !== 'destroyed' && state !== 'new') {
        if (state === 'visible') run('hide');
        run('destroy');
      }
      state = 'destroyed';
    },
    get state() {
      return state;
    },
    log,
  };
}

/** F20: keep-alive cache; destroy mode discards content when hidden. */
export function dashboardContentCache(mode: 'keep-alive' | 'destroy') {
  const store = new Map<string, string>();
  return {
    set: (id: string, content: string): void => void store.set(id, content),
    hide(id: string): void {
      if (mode === 'destroy') store.delete(id);
    },
    get: (id: string): string | undefined => store.get(id),
    size: (): number => store.size,
  };
}

/** F21: runs a content renderer and returns the fallback when it throws. */
export function dashboardGuardContent(
  render: () => string,
  fallback: (error: string) => string,
): { html: string; failed: boolean } {
  try {
    return { html: render(), failed: false };
  } catch (e) {
    return {
      html: fallback(e instanceof Error ? e.message : String(e)),
      failed: true,
    };
  }
}

/** F22: ARIA attributes with overrides; role and label always resolve to something. */
export function dashboardPanelAria(
  def: DashboardPanelDefinition,
): Record<string, string> {
  return { role: 'region', 'aria-label': def.title ?? def.id, ...def.aria };
}

/** F25: serializable definitions keep content references, never functions. */
export function dashboardSerializeDefinitions(
  defs: readonly DashboardPanelDefinition[],
): string {
  return JSON.stringify(defs, (_k, v: unknown) =>
    typeof v === 'function' ? undefined : v,
  );
}
export function dashboardRestoreDefinitions(
  json: string,
  resolveRef: (ref: string) => string | undefined,
): DashboardPanelDefinition[] {
  const data = JSON.parse(json) as DashboardPanelDefinition[];
  const walk = (d: DashboardPanelDefinition): DashboardPanelDefinition => {
    const out = { ...d };
    if (d.contentRef) out.content = resolveRef(d.contentRef) ?? d.content ?? '';
    if (d.children) out.children = d.children.map(walk);
    return out;
  };
  return data.map(walk);
}

/** F18, F26: nesting depth and cycle detection. */
export function dashboardNesting(
  defs: readonly DashboardPanelDefinition[],
  maxDepth = 3,
): { depth: number; ok: boolean; duplicates: string[] } {
  const ids = new Set<string>();
  const dup: string[] = [];
  let depth = 0;
  const walk = (list: readonly DashboardPanelDefinition[], d: number): void => {
    depth = Math.max(depth, d);
    for (const p of list) {
      if (ids.has(p.id)) dup.push(p.id);
      ids.add(p.id);
      if (p.children) walk(p.children, d + 1);
    }
  };
  walk(defs, 1);
  return { depth, ok: depth <= maxDepth && dup.length === 0, duplicates: dup };
}

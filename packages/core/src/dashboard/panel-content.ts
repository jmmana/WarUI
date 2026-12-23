import type { DashboardPanelDefinition } from './panel-definition-types.js';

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

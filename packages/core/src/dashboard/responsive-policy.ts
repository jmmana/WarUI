interface Panel {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

/** A05-F21: which breakpoints receive an edit made at `active`. */
export function dashboardEditTargets(
  active: string,
  order: readonly string[],
  derived: ReadonlySet<string>,
  propagate: boolean,
): string[] {
  if (!propagate) return [active];
  const start = order.indexOf(active);
  return [active, ...order.slice(start + 1).filter((b) => derived.has(b))];
}

export interface DashboardResponsiveState {
  version: number;
  layouts: Record<string, Panel[]>;
  derive: Record<string, string>;
  hidden: Record<string, string[]>;
  constraints: Record<string, unknown>;
}

/** A05-F22: versioned export / import of the responsive state. */
export function dashboardExportResponsive(state: Omit<DashboardResponsiveState, 'version'>): string {
  return JSON.stringify({ version: 1, ...state });
}

export function dashboardImportResponsive(json: string): { state?: DashboardResponsiveState; error?: string } {
  try {
    const raw = JSON.parse(json) as Partial<DashboardResponsiveState>;
    if (raw.version !== 1) return { error: `unsupported version ${String(raw.version)}` };
    if (!raw.layouts || typeof raw.layouts !== 'object') return { error: 'missing layouts' };
    return { state: { version: 1, layouts: raw.layouts, derive: raw.derive ?? {}, hidden: raw.hidden ?? {}, constraints: raw.constraints ?? {} } };
  } catch {
    return { error: 'invalid json' };
  }
}

/** A05-F23: width used to render when a breakpoint is forced. */
export function dashboardForcedBreakpointWidth(
  forced: string | null,
  mins: Readonly<Record<string, number>>,
  containerWidth: number,
  mode: 'constrain' | 'scale' = 'constrain',
): { width: number; scale: number } {
  if (!forced || mins[forced] === undefined) return { width: containerWidth, scale: 1 };
  const w = Math.max(mins[forced]!, 1);
  return mode === 'constrain'
    ? { width: Math.min(w, containerWidth), scale: 1 }
    : { width: w, scale: Math.min(1, containerWidth / w) };
}

/** A05-F24: where focus goes after the breakpoint changed. */
export function dashboardFocusAfterBreakpoint(
  focusedId: string | null,
  visibleIds: readonly string[],
  order: readonly string[],
): string | null {
  if (!focusedId) return null;
  if (visibleIds.includes(focusedId)) return focusedId;
  const at = order.indexOf(focusedId);
  for (let i = at + 1; i < order.length; i++) if (visibleIds.includes(order[i]!)) return order[i]!;
  for (let i = at - 1; i >= 0; i--) if (visibleIds.includes(order[i]!)) return order[i]!;
  return null;
}

/** A05-F25: breakpoint for the first render from a hint or client width. */
export function dashboardInitialBreakpoint(
  hint: string | number | undefined,
  mins: Readonly<Record<string, number>>,
  fallback: string,
): string {
  if (typeof hint === 'string') return mins[hint] === undefined ? fallback : hint;
  if (typeof hint === 'number') {
    let best = fallback;
    let bestMin = -1;
    for (const [name, min] of Object.entries(mins)) if (min <= hint && min > bestMin) [best, bestMin] = [name, min];
    return best;
  }
  return fallback;
}

/** A05-F26: per-panel size class from rendered width. */
export function dashboardSizeClass(width: number, compactBelow = 320, expandedFrom = 640): 'compact' | 'regular' | 'expanded' {
  return width < compactBelow ? 'compact' : width >= expandedFrom ? 'expanded' : 'regular';
}

/** A05-F27: independent instances, each with its own breakpoint state. */
export function dashboardCreateBreakpointScope(mins: Readonly<Record<string, number>>) {
  let width = 0;
  return {
    resize(w: number) {
      width = w;
    },
    current: () => dashboardInitialBreakpoint(width, mins, Object.keys(mins)[0] ?? ''),
  };
}

/** A06-F25: apply remote change notifications unless they echo our own write. */
export function dashboardCreateSyncGuard(selfId: string) {
  let applied = 0;
  return {
    receive(msg: { source: string; key: string; revision: number }, key: string): 'apply' | 'ignore' {
      if (msg.source === selfId || msg.key !== key) return 'ignore';
      if (msg.revision <= applied) return 'ignore';
      applied = msg.revision;
      return 'apply';
    },
  };
}

import type { KanbanHost } from './kanban-host.js';
import type { KanbanBreakpoint } from './kanban-types.js';

const HYSTERESIS = 8;
const OPTIONS = ['orientation', 'density', 'columnWidthMode'] as const;

interface BreakpointState {
  matched: ReadonlySet<KanbanBreakpoint>;
  /** What each overridden option held before, and what was written over it. */
  overrides: Map<(typeof OPTIONS)[number], { base: unknown; value: unknown }>;
}

const states = new WeakMap<KanbanHost, BreakpointState>();

/** Returns the breakpoints a width falls in; one already active holds 8px longer. */
export function getMatchingBreakpoints(
  breakpoints: readonly KanbanBreakpoint[],
  width: number,
  matched: ReadonlySet<KanbanBreakpoint> = new Set(),
): readonly KanbanBreakpoint[] {
  return breakpoints.filter((entry) => {
    const slack = matched.has(entry) ? HYSTERESIS : 0;
    return (
      width >= (entry.minWidth ?? 0) - slack &&
      width < (entry.maxWidth ?? Infinity) + slack
    );
  });
}

/** Writes the merged overrides over the base options; later breakpoints win. */
function setOverrides(
  host: KanbanHost,
  state: BreakpointState,
  matched: readonly KanbanBreakpoint[],
): void {
  const target = host as unknown as Record<string, unknown>;
  for (const [name, { base, value }] of state.overrides)
    // An option the app changed in the meantime stays as the app left it.
    if (target[name] === value) target[name] = base;
  state.overrides.clear();
  const merged = Object.assign({}, ...matched) as Record<string, unknown>;
  for (const name of OPTIONS) {
    const value = merged[name];
    if (value === undefined) continue;
    state.overrides.set(name, { base: target[name], value });
    target[name] = value;
  }
}

/** Keeps the focused element focused when the layout moves it. */
function handleFocusKept(host: KanbanHost): void {
  const root = host.renderRoot as ShadowRoot;
  const focused = root.activeElement as HTMLElement | null;
  if (!focused) return;
  void host.updateComplete.then(() => {
    if (focused.isConnected && root.activeElement !== focused)
      focused.focus({ preventScroll: true });
  });
}

/** Applies the breakpoints the container width falls in, telling the app once per crossing. */
export function handleBreakpoints(host: KanbanHost): void {
  let state = states.get(host);
  if (!state) {
    if (!host.breakpoints?.length) return;
    states.set(
      host,
      (state = { matched: new Set(), overrides: new Map() }),
    );
  }
  const width = host.getBoundingClientRect().width;
  if (!width) return;
  const matched = getMatchingBreakpoints(
    host.breakpoints ?? [],
    width,
    state.matched,
  );
  if (
    matched.length === state.matched.size &&
    matched.every((entry) => state.matched.has(entry))
  )
    return;
  const previous = host.activeBreakpoint;
  state.matched = new Set(matched);
  handleFocusKept(host);
  setOverrides(host, state, matched);
  const breakpoint = matched.at(-1)?.name;
  host.currentBreakpoint = breakpoint;
  if (previous !== breakpoint)
    host.emit('breakpoint-change', { previous, breakpoint });
}

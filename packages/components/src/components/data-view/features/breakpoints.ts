/** Mobile-first breakpoint overrides. */
import type { DataViewHost } from '../data-view-host.js';
import type { WarDataViewBreakpointOverrides } from '../types.js';

const NAMED_BREAKPOINTS: Record<string, number> = {
  xs: 0,
  sm: 480,
  md: 768,
  lg: 1024,
  xl: 1280,
};

/** Merges the overrides of every breakpoint the width has reached. */
function resolveBreakpoints(
  host: DataViewHost,
  map: NonNullable<DataViewHost['breakpoints']>,
  width: number,
): { resolved: WarDataViewBreakpointOverrides; next: string | undefined } {
  const entries = Object.entries(map)
    .map(([key, value]) => [key, NAMED_BREAKPOINTS[key] ?? Number(key), value] as const)
    .filter(([, threshold]) => Number.isFinite(threshold))
    .sort((a, b) => a[1] - b[1]);
  const previousName = host.activeBreakpoint;
  const active = entries.filter(
    ([key, threshold]) => width >= threshold - (key === previousName ? 8 : 0),
  );
  const resolved: WarDataViewBreakpointOverrides = {};
  for (const [, , value] of active) Object.assign(resolved, value);
  return { resolved, next: active.at(-1)?.[0] };
}

/** Applies the resolved breakpoint overrides to the host. */
function applyBreakpointOverrides(host: DataViewHost, resolved: WarDataViewBreakpointOverrides): void {
  host.applyingBreakpoint = true;
  try {
    if (resolved.layout && !host.layoutOverridden) {
      if (
        !host.layoutModes.length ||
        host.layoutModes.includes(resolved.layout)
      )
        host.setLayout(resolved.layout);
      else
        console.warn(
          `WarDataView: breakpoint layout "${resolved.layout}" is not in layoutModes`,
        );
    }
  } finally {
    host.applyingBreakpoint = false;
  }
  if (resolved.columns !== undefined) host.gridColumns = resolved.columns;
  if (resolved.gap !== undefined) host.gap = resolved.gap;
  if (resolved.density !== undefined) host.density = resolved.density;
  if (resolved.mediaAspectRatio !== undefined)
    host.mediaAspectRatio = resolved.mediaAspectRatio;
}

/** Applies the overrides of the breakpoints the width has reached. */
export function updateBreakpoints(host: DataViewHost, force = false): void {
  const map = host.breakpoints;
  if (!map) return;
  const width =
    host.breakpointBasis === 'viewport'
      ? globalThis.innerWidth
      : host.getBoundingClientRect().width;
  if (!(width > 0) && !force) return;
  const { resolved, next } = resolveBreakpoints(host, map, width);
  const previous = host.activeBreakpoint;
  applyBreakpointOverrides(host, resolved);
  if (next === previous) return;
  host.activeBreakpoint = next;
  if (host.responsiveTemplates) {
    host.rowCache.clear();
    host.requestUpdate();
  }
  const detail = { previous, next, resolvedOptions: resolved };
  host.onBreakpointChange?.(detail);
  host.emit('breakpoint-change', detail);
}

import { html,nothing } from 'lit';
import type { DataListHost } from './data-list-host.js';
import type { WarDataListDeltaOp,WarDataListPerfMetrics,WarDataListPerfMode } from './perf.js';
import { PERF_MODE_SETTINGS,applyDelta as applyDeltaOps,choosePerfMode,coalesceOps,evaluateBudget,hydrationMismatch,hydrationSignature,runInWorker } from './perf.js';
import type { WarDataListPartName,WarDataListThemeName } from './theme.js';
import { PART_NAMES,exportTokens as exportThemeTokens,resolveScheme,sanitizePartClasses,sanitizeTokens } from './theme.js';
import type { WarDataListItem } from './types.js';

/** Executes getPerformanceMode for WarDataList. */
export function getPerformanceMode(host: DataListHost): WarDataListPerfMode {
  if (host.performanceMode !== 'auto') return host.performanceMode;
  if (host.measuredMode) return host.measuredMode;
  const nav = (globalThis.navigator ?? {}) as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  return choosePerfMode({
    deviceMemory: nav.deviceMemory,
    hardwareConcurrency: nav.hardwareConcurrency,
    saveData: nav.connection?.saveData,
  });
}

/** Executes getPerfSettings for WarDataList. */
export function getPerfSettings(host: DataListHost): { overscan: number; animations: boolean; images: 'eager' | 'lazy'; } {
  return PERF_MODE_SETTINGS[host.getPerformanceMode()];
}

/** Executes startFrameMeter for WarDataList. */
export function startFrameMeter(host: DataListHost): void {
  if (host.frameHandle || typeof requestAnimationFrame === 'undefined')
    return;
  host.frameMeter.reset();
  const tick = (time: number) => {
    host.frameMeter.tick(time);
    host.frameHandle = requestAnimationFrame(tick);
  };
  host.frameHandle = requestAnimationFrame(tick);
}

/** Executes stopFrameMeter for WarDataList. */
export function stopFrameMeter(host: DataListHost): void {
  if (host.frameHandle && typeof cancelAnimationFrame !== 'undefined')
    cancelAnimationFrame(host.frameHandle);
  host.frameHandle = 0;
  if (host.performanceMode === 'auto') {
    const fps = host.frameMeter.report().fps;
    if (fps > 0) host.measuredMode = choosePerfMode({ fps });
  }
}

/** Executes getPerfMetrics for WarDataList. */
export function getPerfMetrics(host: DataListHost): WarDataListPerfMetrics {
  return {
    renderMs: host.lastReconcileMs,
    domNodes: host.shadowRoot?.querySelectorAll('*').length ?? 0,
    ...host.frameMeter.report(),
  };
}

/** Executes checkPerfBudget for WarDataList. */
export function checkPerfBudget(host: DataListHost): ReturnType<typeof evaluateBudget> {
  const result = evaluateBudget(host.getPerfMetrics(), host.perfBudget ?? {});
  if (!result.passed) host.event('perfBudgetExceeded', result);
  return result;
}

/** Executes applyOps for WarDataList. */
export function applyOps(host: DataListHost, ops: WarDataListDeltaOp<WarDataListItem>[]): { added: number; updated: number; removed: number; } {
  const existing = new Set(
    host.rawItems.map((item, i) => host.getKey(item, i)),
  );
  const merged = coalesceOps(ops, (item) => host.getKey(item, 0), existing);
  const result = applyDeltaOps(host.rawItems, merged, (item) =>
    host.getKey(item, 0),
  );
  if (
    result.added ||
    result.updated ||
    result.removed ||
    merged.some((op) => op.op === 'move')
  )
    host.items = result.items;
  return {
    added: result.added,
    updated: result.updated,
    removed: result.removed,
  };
}

/** Executes transaction for WarDataList. */
export function transaction(host: DataListHost, change: () => void): void {
  host.beginTransaction('Transaction');
  try {
    change();
  } finally {
    host.endTransaction();
  }
}

/** Executes getHydrationSignature for WarDataList. */
export function getHydrationSignature(host: DataListHost, count = 20): string {
  return hydrationSignature(
    host.rawItems,
    (item) => host.getKey(item, 0),
    count,
  );
}

/** Executes checkHydration for WarDataList. */
export function checkHydration(host: DataListHost, serverSignature: string, count = 20,): ReturnType<typeof hydrationMismatch> {
  const result = hydrationMismatch(
    serverSignature,
    host.getHydrationSignature(count),
  );
  if (result.mismatch) host.event('hydrationMismatch', result);
  return result;
}

/** Executes runOffThread for WarDataList. */
export function runOffThread<A, R>(host: DataListHost, task: (arg: A) => R, arg: A, signal?: AbortSignal,): Promise<R> {
  return runInWorker(task, arg, {
    signal,
    useWorker: host.performanceMode !== 'lite',
  });
}

/** Executes perfOverlayView for WarDataList. */
export function perfOverlayView(host: DataListHost) {
  if (!host.perfOverlay) return nothing;
  const m = host.getPerfMetrics();
  return html`<div
    class="perf-overlay"
    role="status"
    aria-label="Performance metrics"
  >
    render ${m.renderMs.toFixed(1)}ms · nodes ${m.domNodes} · ${m.fps} fps ·
    mode ${host.getPerformanceMode()}
  </div>`;
}

/** Executes getTheme for WarDataList. */
export function getTheme(host: DataListHost): WarDataListThemeName {
  return host.theme;
}

/** Executes setTheme for WarDataList. */
export function setTheme(host: DataListHost, theme: WarDataListThemeName): void {
  const previous = host.theme;
  if (theme === previous) return;
  host.theme = theme;
  host.event('themeChange', {
    theme,
    previous,
    scheme: host.resolvedScheme(),
  });
}

/** Executes resolvedScheme for WarDataList. */
export function resolvedScheme(host: DataListHost): 'light' | 'dark' | 'high-contrast' {
  const dark =
    typeof matchMedia === 'function' &&
    matchMedia('(prefers-color-scheme: dark)').matches;
  return resolveScheme(host.theme, dark);
}

/** Executes getTokens for WarDataList. */
export function getTokens(host: DataListHost): Record<string, string> {
  return { ...sanitizeTokens(host.tokens) };
}

/** Executes exportTokens for WarDataList. */
export function exportTokens(host: DataListHost, format: 'json' | 'css' = 'json'): string {
  return exportThemeTokens(host.getTokens(), format);
}

/** Executes getPartNames for WarDataList. */
export function getPartNames(host: DataListHost): string[] {
  return [...PART_NAMES];
}

/** Executes applyTheme for WarDataList. */
export function applyTheme(host: DataListHost): void {
  host.setAttribute('data-scheme', host.resolvedScheme());
  host.setAttribute('data-size', host.size);
  const next = sanitizeTokens(host.tokens);
  for (const key of host.tokenStyleKeys)
    if (!(key in next)) host.style.removeProperty(key);
  for (const [key, value] of Object.entries(next))
    host.style.setProperty(key, value);
  host.tokenStyleKeys = Object.keys(next);
}

/** Executes partClass for WarDataList. */
export function partClass(host: DataListHost, part: string): string | undefined {
  return sanitizePartClasses(host.partClasses)[part as WarDataListPartName];
}

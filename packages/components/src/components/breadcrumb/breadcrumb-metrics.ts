import type { BreadcrumbHost } from './breadcrumb-host.js';

/** Computes renderStats for WarBreadcrumb. */
export function renderStats(host: BreadcrumbHost): { renders: number; itemsUpdated: number; remeasures: number; } {
  return {
    renders: host.renderCount,
    itemsUpdated: host.itemsUpdated,
    remeasures: host.remeasures,
  };
}

/** Computes layoutShift for WarBreadcrumb. */
export function getLayoutShift(host: BreadcrumbHost): number {
  return host.shift;
}

/** Computes memoryStats for WarBreadcrumb. */
export function getMemoryStats(host: BreadcrumbHost): { listeners: number; cacheEntries: number; pending: number; disposed: boolean; } {
  return {
    listeners: host.disposables.size,
    cacheEntries: host.labelCache.size + host.measureCache.size,
    pending: host.pending.size,
    disposed: host.isDisposed,
  };
}

/** Executes getMetrics for WarBreadcrumb. */
export function getMetrics(host: BreadcrumbHost): { renders: number; lastRender: number; averageRender: number; maxRender: number; } {
  const count = host.samples.length;
  const total = host.samples.reduce((sum, value) => sum + value, 0);
  return {
    renders: host.renderCount,
    lastRender: host.samples.at(-1) ?? 0,
    averageRender: count ? total / count : 0,
    maxRender: count ? Math.max(...host.samples) : 0,
  };
}

import type { BreadcrumbHost } from './breadcrumb-host.js';

/** Executes whenIdle for WarBreadcrumb. */
export async function resolveIdle(host: BreadcrumbHost): Promise<void> {
  do await host.updateComplete;
  while (host.pending.size || host.isUpdatePending);
}

/** Executes now for WarBreadcrumb. */
export function getNow(host: BreadcrumbHost): number {
  return host.freezeTime > 0 ? host.freezeTime : Date.now();
}

/** Executes nextId for WarBreadcrumb. */
export function createId(host: BreadcrumbHost): string {
  host.idCounter++;
  return host.testMode
    ? `war-breadcrumb-${host.seed}-${host.idCounter}`
    : `war-breadcrumb-${Math.random().toString(36).slice(2, 8)}-${host.idCounter}`;
}

/** Executes batch for WarBreadcrumb. */
export async function applyBatch(host: BreadcrumbHost, change: () => void,): Promise<{ renders: number; itemsUpdated: number }> {
  const before = host.renderCount;
  const updated = host.itemsUpdated;
  change();
  await host.updateComplete;
  return {
    renders: host.renderCount - before,
    itemsUpdated: host.itemsUpdated - updated,
  };
}

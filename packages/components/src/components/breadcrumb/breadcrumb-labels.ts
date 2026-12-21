import type { BreadcrumbHost } from './breadcrumb-host.js';

/** Executes expireLabels for WarBreadcrumb. */
export function applyLabelExpiry(host: BreadcrumbHost): void {
  if (host.cacheTtl <= 0) return;
  const limit = Date.now() - host.cacheTtl;
  for (const [id, stamp] of host.cacheStamps)
    if (stamp < limit) {
      host.labelCache.delete(id);
      host.cacheStamps.delete(id);
    }
}

/** Executes cancelPending for WarBreadcrumb. */
export function applyPendingCancel(host: BreadcrumbHost): void {
  host.resolverVersion++;
  host.pending.clear();
}

/** Executes saveLabel for WarBreadcrumb. */
export function updateLabel(host: BreadcrumbHost, id: string, label: string, version: number): void {
  if (version !== host.resolverVersion) return;
  host.pending.delete(id);
  host.labelCache.set(id, label);
  host.cacheStamps.set(id, Date.now());
  host.requestUpdate();
}

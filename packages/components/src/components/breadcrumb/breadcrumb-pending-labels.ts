import type { BreadcrumbHost } from './breadcrumb-host.js';

/** Executes cancelPending for WarBreadcrumb. */
export function applyPendingCancel(host: BreadcrumbHost): void {
  host.resolverVersion++;
  host.pending.clear();
}

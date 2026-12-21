import { loadTrail } from './breadcrumb-data.js';
import type { BreadcrumbHost } from './breadcrumb-host.js';

/** Executes restore for WarBreadcrumb. */
export function loadPersistedTrail(host: BreadcrumbHost): boolean {
  if (!host.persistKey) return false;
  const saved = loadTrail(host.storage, host.persistKey);
  if (!saved?.length) return false;
  host.items = saved;
  host.currentIndex = undefined;
  return true;
}

import type { BreadcrumbHost } from './breadcrumb-host.js';
import { formatPath } from './breadcrumb-path-format.js';

/** Computes pathText for WarBreadcrumb. */
export function getPathText(host: BreadcrumbHost): string {
  return host.trail.map((item) => item.label).join(host.pathSeparator);
}

/** Executes copyPath for WarBreadcrumb. */
export async function handleCopyPath(host: BreadcrumbHost, format: 'text' | 'url' | 'markdown' = host.copyFormat,): Promise<boolean> {
  const text = formatPath(host.trail, format, host.pathSeparator);
  try {
    await navigator.clipboard?.writeText(text);
  } catch {
    return false;
  }
  host.isCopied = true;
  host.requestUpdate();
  host.emit('breadcrumb-copied', { text, format });
  globalThis.setTimeout(() => {
    host.isCopied = false;
    host.requestUpdate();
  }, 1500);
  return true;
}

/** Executes addFavorite for WarBreadcrumb. */
export function applyFavorite(host: BreadcrumbHost): void {
  const items = host.trail;
  const label = host.pathText;
  if (host.favorites.some((favorite) => favorite.label === label)) return;
  const href = items.at(-1)?.href;
  host.favorites = [...host.favorites, { label, ...(href ? { href } : {}) }];
  host.emit('breadcrumb-favorite-change', { favorites: host.favorites });
}

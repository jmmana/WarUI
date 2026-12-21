import { safeHref } from '../icon-button/icon-sanitizer.js';
import { addVisit } from './breadcrumb-data.js';
import type { BreadcrumbHost } from './breadcrumb-host.js';
import type { WarBreadcrumbItem } from './breadcrumb-types.js';

/** Executes visit for WarBreadcrumb. */
export function applyVisit(host: BreadcrumbHost, item: WarBreadcrumbItem): void {
  host.visited = addVisit(host.visited, item, host.historyLimit);
  host.requestUpdate();
}

/** Computes historyState for WarBreadcrumb. */
export function getHistoryState(host: BreadcrumbHost): { breadcrumbIndex: number } | undefined {
  return host.historyIndex === undefined
    ? undefined
    : { breadcrumbIndex: host.historyIndex };
}

/** Computes canGoUp for WarBreadcrumb. */
export function canGoUp(host: BreadcrumbHost): boolean {
  return getActiveIndex(host, host.trail) > 0;
}

/** Executes activeIndex for WarBreadcrumb. */
export function getActiveIndex(host: BreadcrumbHost, items: readonly WarBreadcrumbItem[]): number {
  if (host.autoCurrent && host.address) {
    const found = resolveAddressIndex(host, items);
    if (found >= 0) return found;
  }
  const marked = items.findIndex((item) => item.current);
  return host.currentIndex ?? (marked >= 0 ? marked : items.length - 1);
}

/** Executes matchAddress for WarBreadcrumb. */
export function resolveAddressIndex(host: BreadcrumbHost, items: readonly WarBreadcrumbItem[]): number {
  const target = host.address.split(/[?#]/)[0] ?? '';
  let best = -1;
  let bestLength = -1;
  items.forEach((item, index) => {
    const href = item.href?.split(/[?#]/)[0];
    if (!href) return;
    const hit =
      host.matchMode === 'exact'
        ? item.href === host.address
        : host.matchMode === 'path'
          ? href === target
          : target === href ||
            target.startsWith(href.endsWith('/') ? href : `${href}/`);
    if (hit && href.length > bestLength) {
      best = index;
      bestLength = href.length;
    }
  });
  return best;
}

/** Executes linkTarget for WarBreadcrumb. */
export function getLinkTarget(host: BreadcrumbHost, item: WarBreadcrumbItem): string {
  return item.target || host.target || (host.openInNewTab ? '_blank' : '');
}

/** Executes isExternal for WarBreadcrumb. */
export function isExternal(host: BreadcrumbHost, item: WarBreadcrumbItem): boolean {
  const href = safeHref(item.href);
  if (!href || !/^[a-z][a-z0-9+.-]*:/i.test(href)) return false;
  try {
    return new URL(href).origin !== globalThis.location?.origin;
  } catch {
    return false;
  }
}

/** Executes onLinkClick for WarBreadcrumb. */
export function handleLinkClick(host: BreadcrumbHost, event: MouseEvent, item: WarBreadcrumbItem, index: number,): void {
  const modified =
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0;
  const proceed = host.emit(
    'breadcrumb-item-click',
    { item, index, href: safeHref(item.href), modified },
    { cancelable: true },
  );
  if (!proceed) {
    event.preventDefault();
    return;
  }
  const handled =
    host.interceptLinks ||
    host.sectionTrail ||
    !!host.beforeNavigate ||
    !!host.router;
  if (modified || !handled || getLinkTarget(host, item) === '_blank') return;
  event.preventDefault();
  void host.applyGo(item, index);
}

/** Executes navigateTo for WarBreadcrumb. */
export async function applyNavigation(host: BreadcrumbHost, target: number | string): Promise<boolean> {
  const items = host.trail;
  const index =
    typeof target === 'number'
      ? target
      : items.findIndex((item) => item.id === target);
  const item = items[index];
  if (!item) return false;
  const proceed = host.emit(
    'breadcrumb-item-click',
    { item, index, href: safeHref(item.href), modified: false },
    { cancelable: true },
  );
  return proceed ? host.applyGo(item, index) : false;
}

/** Executes goUp for WarBreadcrumb. */
export function openParent(host: BreadcrumbHost): Promise<boolean> {
  const index = getActiveIndex(host, host.trail) - 1;
  return index >= 0 ? host.navigateTo(index) : Promise.resolve(false);
}

/** Executes activeIndexForDom for WarBreadcrumb. */
export function getDomActiveIndex(host: BreadcrumbHost): number {
  const items = host.trail;
  return items.length ? getActiveIndex(host, items) : -1;
}

/** Handles onPopState callback for WarBreadcrumb. */
export function handlePopState(host: BreadcrumbHost, event: PopStateEvent): void {
  if (!host.syncHistory) return;
  const state = event.state as { breadcrumbIndex?: number } | null;
  if (typeof state?.breadcrumbIndex === 'number') {
    host.currentIndex = state.breadcrumbIndex;
    host.historyIndex = state.breadcrumbIndex;
  }
}

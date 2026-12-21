import { safeHref } from '../icon-button/icon-sanitizer.js';
import type { BreadcrumbHost } from './breadcrumb-host.js';
import type { WarBreadcrumbItem } from './breadcrumb-types.js';

/** Executes menuWindow for WarBreadcrumb. */
export function getMenuWindow(host: BreadcrumbHost, total: number): { start: number; end: number } {
  const height = Math.max(1, host.menuItemHeight);
  const start = Math.max(0, Math.floor(host.menuScroll / height) - 4);
  return { start, end: Math.min(total, start + 8 + 8) };
}

/** Executes openItemMenu for WarBreadcrumb. */
export async function openItemMenu(host: BreadcrumbHost, index: number, kind: 'siblings' | 'children',): Promise<void> {
  const item = host.trail[index];
  if (!item) return;
  const key = `${kind}-${index}`;
  if (host.menu?.key === key) {
    host.menu = undefined;
    host.requestUpdate();
    return;
  }
  host.menu = {
    key,
    entries: item[kind] ?? [],
    loading: !!host.loadItems,
    error: false,
    query: '',
  };
  host.requestUpdate();
  if (!host.loadItems) return;
  try {
    const entries = await host.loadItems(item, index, kind);
    if (host.menu?.key === key)
      host.menu = { ...host.menu, entries, loading: false };
  } catch {
    host.emit('breadcrumb-load-error', { item, index, kind });
    if (host.menu?.key === key)
      host.menu = { ...host.menu, loading: false, error: true };
  }
  host.requestUpdate();
}

/** Executes chooseEntry for WarBreadcrumb. */
export function handleEntryChoice(host: BreadcrumbHost, event: MouseEvent, entry: WarBreadcrumbItem, index: number,): void {
  const proceed = host.emit(
    'breadcrumb-menu-select',
    { item: entry, index, href: safeHref(entry.href) },
    { cancelable: true },
  );
  host.menu = undefined;
  host.requestUpdate();
  if (!proceed) {
    event.preventDefault();
    return;
  }
  if (host.router || host.interceptLinks) {
    event.preventDefault();
    host.router?.(safeHref(entry.href), entry);
  }
}

/** Executes onMenuKey for WarBreadcrumb. */
export function handleMenuKeydown(host: BreadcrumbHost, event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    host.renderRoot
      .querySelector<HTMLElement>(
        '[part="menu-button"][aria-expanded="true"], [part="favorites-button"][aria-expanded="true"]',
      )
      ?.focus();
    host.menu = undefined;
    host.contextFor = -1;
    host.requestUpdate();
    return;
  }
  if (
    host.typeAhead &&
    event.key.length === 1 &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey &&
    !(event.target instanceof HTMLInputElement)
  ) {
    const items = Array.from(
      host.renderRoot.querySelectorAll<HTMLElement>(
        '[part="menu"] [role="menuitem"]',
      ),
    );
    const at = items.indexOf(event.target as HTMLElement);
    const order = [...items.slice(at + 1), ...items.slice(0, at + 1)];
    order
      .find((entry) =>
        entry.textContent
          .trim()
          .toLowerCase()
          .startsWith(event.key.toLowerCase()),
      )
      ?.focus();
    return;
  }
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
  const entries = Array.from(
    host.renderRoot.querySelectorAll<HTMLElement>(
      '[part="menu"] [role="menuitem"]',
    ),
  );
  const at = entries.indexOf(event.target as HTMLElement);
  const next = event.key === 'ArrowDown' ? at + 1 : at - 1;
  entries[(next + entries.length) % entries.length]?.focus();
  event.preventDefault();
}

import type { PropertyValues } from 'lit';
import type { WarToastHistoryEntry } from './toast-history.js';
import { createToaster, type WarToasterStore } from './toast-store.js';
import type { Row } from './toast-center-types.js';
import type { ToastCenterHost } from './toast-center-host.js';
import type { WarToastCenter } from './war-toast-center.js';

/** Computes store for WarToastCenter. */
export function store(host: ToastCenterHost): WarToasterStore {
  return createToaster({ id: host.toasterId });
}

/** Executes willUpdate for WarToastCenter. */
export function willUpdate(host: ToastCenterHost, changed: PropertyValues): void {
  if (changed.has('toasterId') && host.isConnected) host.attach();
}

/** Executes attach for WarToastCenter. */
export function attach(host: ToastCenterHost): void {
  host.unsubscribe?.();
  const store = host.store;
  host.bound = store;
  const sync = () => {
    host.entries = store.getHistory();
  };
  sync();
  host.unsubscribe = store.subscribeHistory(sync);
}

/** Executes show for WarToastCenter. */
export function show(host: ToastCenterHost): void {
  host.setOpen(true);
}

/** Executes hide for WarToastCenter. */
export function hide(host: ToastCenterHost): void {
  host.setOpen(false);
}

/** Executes toggle for WarToastCenter. */
export function toggle(host: ToastCenterHost): void {
  host.setOpen(!host.open);
}

/** Executes setOpen for WarToastCenter. */
export function setOpen(host: ToastCenterHost, open: boolean): void {
  if (open === host.open) return;
  host.open = open;
  host.emit('center-open-change', { open });
}

/** Executes scrollToEntry for WarToastCenter. */
export function scrollToEntry(host: ToastCenterHost, id: string): void {
  const index = host.rows().findIndex((row) => row.entry?.id === id);
  if (index < 0) return;
  const list = host.shadowRoot?.querySelector<HTMLElement>('ul');
  if (list) {
    list.scrollTop = index * host.estimatedRowHeight;
    host.scrollTop = list.scrollTop;
  }
}

/** Executes text for WarToastCenter. */
export function text(host: ToastCenterHost, key: string, values: Record<string, string | number> = {},): string {
  return host.localize.message(key, values);
}

/** Executes visible for WarToastCenter. */
export function visible(host: ToastCenterHost): WarToastHistoryEntry[] {
  return host.filter === 'all'
    ? host.entries
    : host.entries.filter((e) => e.type === host.filter);
}

/** Executes rows for WarToastCenter. */
export function rows(host: ToastCenterHost): Row[] {
  const entries = host.visible();
  if (host.groupBy === 'none')
    return entries.map((entry) => ({ kind: 'entry', key: entry.id, entry }));
  const rows: Row[] = [];
  let last = '';
  const start = new Date().setHours(0, 0, 0, 0);
  for (const entry of entries) {
    const label =
      host.groupBy === 'type'
        ? entry.type
        : entry.dismissedAt >= start
          ? host.text('toastCenterToday')
          : host.text('toastCenterEarlier');
    if (label !== last) {
      rows.push({ kind: 'group', key: `group:${label}`, label });
      last = label;
    }
    rows.push({ kind: 'entry', key: entry.id, entry });
  }
  return rows;
}

/** Executes virtual for WarToastCenter. */
export function virtual(host: ToastCenterHost, total: number): boolean {
  return (
    host.virtualize === 'true' || (host.virtualize === 'auto' && total > 100)
  );
}

/** Executes onFilter for WarToastCenter. */
export function onFilter(host: ToastCenterHost, event: Event): void {
  host.filter = (event.target as HTMLSelectElement).value;
  host.emit('filter-change', { filter: host.filter });
}

/** Executes clear for WarToastCenter. */
export function clear(host: ToastCenterHost): void {
  if (host.confirmClear && !host.confirming) {
    host.confirming = true;
    return;
  }
  host.confirming = false;
  host.bound?.clearHistory(
    host.filter === 'all' ? undefined : { type: host.filter },
  );
}

/** Executes toggleRead for WarToastCenter. */
export function toggleRead(host: ToastCenterHost, entry: WarToastHistoryEntry): void {
  if (entry.read) host.bound?.markUnread(entry.id);
  else host.bound?.markRead(entry.id);
}

/** Executes onKey for WarToastCenter. */
export function onKey(host: ToastCenterHost, event: KeyboardEvent, entry?: WarToastHistoryEntry): void {
  if (!host.keyboardShortcuts) return;
  const rows = Array.from(
    host.shadowRoot?.querySelectorAll<HTMLElement>('[part="entry"]') ?? [],
  );
  const index = rows.indexOf(event.currentTarget as HTMLElement);
  if (event.key === 'ArrowDown') rows[index + 1]?.focus();
  else if (event.key === 'ArrowUp') rows[index - 1]?.focus();
  else if (event.key === 'Escape' && host.placement !== 'inline') host.hide();
  else if (entry && (event.key === 'r' || event.key === 'R'))
    host.toggleRead(entry);
  else if (entry && event.key === 'Delete') host.bound?.removeEntry(entry.id);
  else if (event.key.toLowerCase() === 'a' && event.shiftKey)
    host.bound?.markAllRead();
  else return;
  event.preventDefault();
}

/** Executes updated for WarToastCenter. */
export function updated(host: ToastCenterHost): void {
  const total = host.rows().length;
  if (!host.virtual(total)) {
    host.style.removeProperty('--war-toast-center-top');
    host.style.removeProperty('--war-toast-center-bottom');
    return;
  }
  const [from, to] = host.window(total);
  host.style.setProperty(
    '--war-toast-center-top',
    `${from * host.estimatedRowHeight}px`,
  );
  host.style.setProperty(
    '--war-toast-center-bottom',
    `${(total - to) * host.estimatedRowHeight}px`,
  );
}

/** Executes window for WarToastCenter. */
export function window(host: ToastCenterHost, total: number): [number, number] {
  const view = 400;
  const first = Math.max(
    0,
    Math.floor(host.scrollTop / host.estimatedRowHeight) - host.overscan,
  );
  const last = Math.min(
    total,
    Math.ceil((host.scrollTop + view) / host.estimatedRowHeight) +
      host.overscan,
  );
  return [first, last];
}

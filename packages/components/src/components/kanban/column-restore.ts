import { parseLayoutState } from './column-state-values.js';
import { getColumnNodes } from './board-groups.js';
import { getStartedColumns, getWidthLimits } from './column-actions.js';
import type { KanbanHost } from './kanban-host.js';

const timers = new WeakMap<KanbanHost, number>();
/** Restored layouts that wait for the columns, with the scroll position they ask for. */
const waiting = new WeakMap<KanbanHost, number | undefined>();

/** Drops the columns a restored layout names and the board lacks, and keeps widths in range. */
function applyRestore(host: KanbanHost): void {
  if (!waiting.has(host) || !host.columns.length) return;
  const scrollLeft = waiting.get(host);
  waiting.delete(host);
  const columns = new Map(
    getColumnNodes(host).map(({ column }) => [column.id, column]),
  );
  const unknown = new Set<string>();
  const isKnown = (id: string): boolean => columns.has(id) || !unknown.add(id);
  const pick = <T>(map: Readonly<Record<string, T>> | undefined) =>
    Object.entries(map ?? {}).filter(([id]) => isKnown(id));
  host.columnWidths = Object.fromEntries(
    pick(host.columnWidths).map(([id, width]) => {
      const { min, max } = getWidthLimits(host, columns.get(id)!);
      return [id, Math.round(Math.min(max, Math.max(min, width)))];
    }),
  );
  host.pinnedColumns = Object.fromEntries(pick(host.pinnedColumns));
  host.collapsedColumnIds = (host.collapsedColumnIds ?? []).filter(isKnown);
  if (unknown.size)
    console.warn('WarKanban: layout state names unknown columns', [...unknown]);
  // The restored layout decides which of these are collapsed, not `collapsed`.
  columns.forEach((_, id) => getStartedColumns(host).add(id));
  if (scrollLeft !== undefined)
    void host.updateComplete.then(() => (host.scrollLeft = scrollLeft));
}

/** Applies a validated layout; with no columns yet, it is checked when they arrive. */
export function setLayoutState(
  element: unknown,
  value: unknown,
  version: number,
): void {
  const valid = parseLayoutState(value, version);
  if (!valid) return;
  const host = element as KanbanHost;
  host.columnWidths = valid.widths;
  host.pinnedColumns = valid.pinned;
  host.collapsedColumnIds = valid.collapsed;
  if (valid.density) host.density = valid.density;
  waiting.set(host, valid.scrollLeft);
  applyRestore(host);
}

/** Finishes a waiting restore and collapses, once, each column that asks to start collapsed. */
export function handleColumnsDrawn(host: KanbanHost): void {
  const started = getStartedColumns(host);
  const getStarting = (): string[] =>
    getColumnNodes(host)
      .filter(({ column }) => column.collapsed && !started.has(column.id))
      .map(({ column }) => column.id);
  const isNew = getStarting().length > 0;
  if (!isNew && !waiting.has(host)) return;
  // After this update, so the change draws in one of its own.
  queueMicrotask(() => {
    applyRestore(host);
    const ids = getStarting();
    if (!ids.length) return;
    ids.forEach((id) => started.add(id));
    host.collapsedColumnIds = [
      ...new Set([...(host.collapsedColumnIds ?? []), ...ids]),
    ];
  });
}

/** Waits for a quiet moment, then tells the app the layout changed. */
export function handleLayoutChange(element: unknown): void {
  const host = element as KanbanHost;
  handleLayoutCancel(host);
  timers.set(
    host,
    window.setTimeout(
      () => host.emit('layout-state-change', { state: host.getLayoutState() }),
      host.layoutStateDebounce ?? 250,
    ),
  );
}

/** Forgets a report that has not been sent yet. */
export function handleLayoutCancel(host: KanbanHost): void {
  clearTimeout(timers.get(host));
}

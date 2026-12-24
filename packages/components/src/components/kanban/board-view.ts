import { html, type TemplateResult } from 'lit';
import { handleBreakpoints } from './board-breakpoints.js';
import type { ColumnContext } from './board-column.js';
import { getColumnEntries, isColumnVirtual } from './board-column-window.js';
import { renderColumnNode } from './board-group.js';
import { getUniqueColumns } from './board-groups.js';
import { getPinnedOrder } from './column-actions.js';
import type { KanbanHost } from './kanban-host.js';
import { renderKeptList } from './keep-repeat.js';

/** What the board controller starts, stops and runs after each update. */
interface Watcher {
  connect(): void;
  disconnect(): void;
  update(): void;
}

/** Columns asked for by `scrollToColumn` that are out of view. */
const forced = new WeakMap<KanbanHost, string>();
const drawn = new WeakMap<KanbanHost, string>();

/** Renders the columns of a board without lanes, windowed when asked. */
export function renderColumnList(context: ColumnContext): unknown {
  const { host, defaultWidth } = context;
  const columns = getPinnedOrder(host, getUniqueColumns(host.columns));
  const entries = isColumnVirtual(host)
    ? getColumnEntries(host, columns, defaultWidth, forced.get(host))
    : columns;
  return renderKeptList(
    entries,
    (entry) => entry.id,
    (entry): TemplateResult =>
      'space' in entry
        ? html`<div
            class="war-kanban-column-space"
            aria-hidden="true"
            style="flex:0 0 ${entry.space}px"
          ></div>`
        : renderColumnNode(context, entry),
    'data-column-id',
  );
}

/** Draws a column that is out of view, so that it can be scrolled to. */
export async function handleColumnForced(
  host: KanbanHost,
  columnId: string,
): Promise<void> {
  if (!isColumnVirtual(host)) return;
  forced.set(host, columnId);
  host.requestUpdate();
  await host.updateComplete;
}

/** Returns the ids of the columns drawn now. */
function getDrawnIds(host: KanbanHost): string[] {
  return Array.from(
    host.renderRoot.querySelectorAll<HTMLElement>('.war-kanban-column'),
    (column) => column.dataset['columnId']!,
  );
}

/** Numbers the drawn columns among all of them and reports a change of which are drawn. */
function handleColumnsRendered(host: KanbanHost): void {
  if (!isColumnVirtual(host)) return;
  const all = getPinnedOrder(host, getUniqueColumns(host.columns));
  const columnIds = getDrawnIds(host);
  for (const element of host.renderRoot.querySelectorAll<HTMLElement>(
    '.war-kanban-column',
  )) {
    const at = all.findIndex((item) => item.id === element.dataset['columnId']);
    element.setAttribute('aria-setsize', String(all.length));
    element.setAttribute('aria-posinset', String(at + 1));
  }
  const key = JSON.stringify(columnIds);
  if (drawn.get(host) === key) return;
  drawn.set(host, key);
  host.emit('rendered-columns-change', { columnIds, total: all.length });
}

/** Renders again when scrolling or resizing brought other columns into view. */
function handleWindowMoved(host: KanbanHost): void {
  if (!isColumnVirtual(host)) return;
  const columns = getPinnedOrder(host, getUniqueColumns(host.columns));
  const next = getColumnEntries(
    host,
    columns,
    host.columnWidth,
    forced.get(host),
  )
    .filter((entry) => !('space' in entry))
    .map((entry) => entry.id);
  if (next.join() !== getDrawnIds(host).join()) host.requestUpdate();
}

/** Watches the container width and the horizontal scroll: breakpoints and columns in view. */
export function createViewWatcher(host: KanbanHost, columns: Watcher): Watcher {
  let observer: ResizeObserver | undefined;
  const scroll = (event: Event): void => {
    if (!(event.target as HTMLElement).matches?.('[part="board"]')) return;
    handleWindowMoved(host);
  };
  let frame = 0;
  // A new layout inside the observer's own callback is a loop error in WebKit.
  const resize = (): void => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      handleBreakpoints(host);
      handleWindowMoved(host);
    });
  };
  return {
    connect() {
      columns.connect();
      host.renderRoot.addEventListener('scroll', scroll, true);
      if (typeof ResizeObserver === 'undefined') return;
      observer = new ResizeObserver(resize);
      observer.observe(host);
    },
    disconnect() {
      columns.disconnect();
      host.renderRoot.removeEventListener('scroll', scroll, true);
      observer?.disconnect();
      cancelAnimationFrame(frame);
    },
    update() {
      columns.update();
      // After this update, so a changed option draws in one of its own.
      if (host.breakpoints || host.activeBreakpoint)
        queueMicrotask(() => handleBreakpoints(host));
      handleColumnsRendered(host);
    },
  };
}

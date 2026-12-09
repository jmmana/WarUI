/**
 * `syncGroup` of `<war-grid>` (GRID-A26): grids with the same name in the same
 * document or shadow root mirror selection, sorting, filters and scrolling.
 */
import type { GridApi } from './create-grid.js';
import type { GridSort } from './state.js';

export interface WarGridGroupSyncOptions {
  /** Rows are matched by id; ids a grid does not have are ignored. */
  readonly selection?: boolean;
  readonly sort?: boolean;
  readonly filter?: boolean;
  readonly scroll?: boolean;
}

interface Synced extends HTMLElement {
  readonly api: GridApi<Record<string, unknown>> | undefined;
  readonly syncOptions: WarGridGroupSyncOptions | undefined;
  filterModel: Readonly<Record<string, string>>;
  quickFilter: string;
}

/** What was just written into a grid, so that it is not sent back. */
const received = new WeakMap<Element, Map<string, string>>();

const echo = (grid: Element, kind: string, value: string): boolean => {
  const mine = received.get(grid);
  if (mine?.get(kind) !== value) return false;
  mine.delete(kind);
  return true;
};
const expect = (grid: Element, kind: string, value: string) => {
  const mine = received.get(grid) ?? new Map<string, string>();
  received.set(grid, mine.set(kind, value));
};

const peersOf = (
  source: Synced,
  kind: keyof WarGridGroupSyncOptions,
): Synced[] => {
  const name = source.getAttribute('sync-group');
  if (!name || source.syncOptions?.[kind] === false) return [];
  const root = source.getRootNode() as ParentNode;
  return [...root.querySelectorAll<Synced>('[sync-group]')].filter(
    (peer) =>
      peer !== source &&
      peer.getAttribute('sync-group') === name &&
      peer.syncOptions?.[kind] !== false &&
      peer.api !== undefined,
  );
};

function mirror(source: Synced, event: Event): void {
  const detail = (event as CustomEvent).detail as Record<string, unknown>;
  if (event.type === 'war-selection-change') {
    const ids = (detail['rowIds'] ?? []) as readonly string[];
    if (echo(source, 'selection', JSON.stringify(ids))) return;
    for (const peer of peersOf(source, 'selection')) {
      const api = peer.api!;
      const next = ids.filter((id) => api.getRowById(id) !== undefined);
      const text = JSON.stringify(next);
      if (JSON.stringify(api.getState().selection.rowIds) === text) continue;
      expect(peer, 'selection', text);
      api.setSelection(next);
    }
  } else if (event.type === 'war-sort-change') {
    const sort = detail['sort'] as readonly GridSort[];
    const text = JSON.stringify(sort);
    if (echo(source, 'sort', text)) return;
    for (const peer of peersOf(source, 'sort')) {
      const api = peer.api!;
      if (JSON.stringify(api.getState().query.sort) === text) continue;
      const known = new Set(api.getColumns().map((column) => column.id));
      const next = sort.filter((item) => known.has(item.columnId));
      expect(peer, 'sort', JSON.stringify(next));
      api.setSort(next);
    }
  } else if (event.type === 'war-filter-change') {
    for (const peer of peersOf(source, 'filter')) {
      // Both setters ignore an equal value, which ends the round trip.
      peer.filterModel = source.filterModel;
      peer.quickFilter = source.quickFilter;
    }
  }
}

function mirrorScroll(source: Synced, target: Element): void {
  if (!target.classList.contains('wg-grid')) return;
  for (const peer of peersOf(source, 'scroll')) {
    const other = peer.querySelector('.wg-grid');
    if (!other) continue;
    if (other.scrollTop !== target.scrollTop)
      other.scrollTop = target.scrollTop;
    if (other.scrollLeft !== target.scrollLeft)
      other.scrollLeft = target.scrollLeft;
  }
}

/** Listens on the element; adding the same listeners again does nothing. */
const handlers = new WeakMap<Element, [EventListener, EventListener]>();
export function joinElementSync(element: HTMLElement): void {
  let own = handlers.get(element);
  if (!own) {
    const source = element as Synced;
    own = [
      (event) => {
        // A grid nested in a detail panel reports for itself.
        if (event.target === element) mirror(source, event);
      },
      (event) => {
        const target = event.target as Element;
        if (target.parentElement?.parentElement === element)
          mirrorScroll(source, target);
      },
    ];
    handlers.set(element, own);
  }
  for (const type of ['selection', 'sort', 'filter'])
    element.addEventListener(`war-${type}-change`, own[0]);
  element.addEventListener('scroll', own[1], true);
}

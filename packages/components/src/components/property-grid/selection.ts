/** `selectedProperty`: the row that stays selected while the order changes. */
import { isFiltering } from './modified-filter.js';
import type { GridContext } from './features/grid.js';
import { formatPath, parsePath } from './object-path.js';
import { createRows } from './property-rows.js';
import { getRowId, getState } from './grid-state.js';
import type { GridRow } from './property-row.js';
import type { WarPropertyGrid } from './war-property-grid.js';

interface Seen {
  /** The rows drawn last, and what decides their order. */
  readonly ids: readonly string[];
  readonly layout: string;
  readonly selected: string | undefined;
}

/** The focus as it was before the rows are drawn again. */
interface Focus {
  readonly element: HTMLElement;
  readonly row: string;
}

const seen = new WeakMap<WarPropertyGrid, Seen>();

/** The row of `selectedProperty`, read in `pathSyntax`. */
function getSelectedId(host: WarPropertyGrid): string | undefined {
  const keys =
    host.selectedProperty && parsePath(host.selectedProperty, host.pathSyntax);
  return keys ? getRowId(keys) : undefined;
}

/** A row the user focused becomes the selection, and says so. */
export function setSelection(context: GridContext, row: GridRow): void {
  if (row.kind !== 'property' || row.type === 'status') return;
  const selectedProperty = formatPath(row.path, context.host.pathSyntax);
  if (context.host.selectedProperty === selectedProperty) return;
  // Focus is where it should be: nothing to reveal.
  const before = seen.get(context.host);
  if (before) seen.set(context.host, { ...before, selected: row.id });
  context.host.selectedProperty = selectedProperty;
  context.emit('selection-change', { selectedProperty });
}

function getFocus(host: WarPropertyGrid): Focus | undefined {
  const element = host.shadowRoot?.activeElement as HTMLElement | null;
  const row = element?.closest<HTMLElement>('[data-row]')?.dataset.row;
  return element && row ? { element, row } : undefined;
}

const getElement = (
  host: WarPropertyGrid,
  id: string,
): HTMLElement | undefined =>
  [...host.shadowRoot!.querySelectorAll<HTMLElement>('[data-row]')].find(
    (element) => element.dataset.row === id,
  );

/** Opens the heading and the objects above a row that a new layout closed. */
export function openRow(context: GridContext, id: string): void {
  const state = getState(context.host);
  // With everything open, the rows that hold this one are above it.
  const all = createRows({ ...context, state, all: true });
  const at = all.findIndex((row) => row.id === id);
  if (at < 0) return;
  let level = all[at]!.level;
  for (let i = at - 1; i >= 0 && level > 1; i--) {
    const row = all[i]!;
    if (row.level >= level) continue;
    level = row.level;
    if (row.kind === 'category') state.closed.delete(row.id);
    else state.open.add(row.id);
  }
  context.host.requestUpdate();
}

/** Gives the focus back after rows moved; a row that left hands it on. */
function updateFocus({ host }: GridContext, focus: Focus, before: Seen): void {
  const now = host.shadowRoot!.activeElement;
  const row = getElement(host, focus.row);
  if (row) {
    if (now && row.contains(now)) return;
    const same = focus.element.isConnected && row.contains(focus.element);
    (same ? focus.element : row).focus();
    return;
  }
  const rows = host.shadowRoot!.querySelectorAll<HTMLElement>('[data-row]');
  // With no row left there is no grid: the empty message takes the focus.
  const grid = host.shadowRoot!.querySelector<HTMLElement>(
    '[part="grid"], [part="status"]',
  )!;
  // Filtered out: the grid keeps the focus, the selection stays.
  if (host.search.trim() || isFiltering(host) || !rows.length) {
    grid.tabIndex = -1;
    grid.focus();
    return;
  }
  const at = Math.min(before.ids.indexOf(focus.row), rows.length - 1);
  rows[Math.max(0, at)]!.focus();
}

function getLayout({ host }: GridContext): string {
  const { sortMode, view, groupByCategory, sorting } = host;
  return [sortMode, view, groupByCategory, sorting?.direction].join();
}

/**
 * Called while the old rows are still on screen: after the new ones are, the
 * focus and the selection are put where their rows went.
 */
export function handleSelection(
  context: GridContext,
  rows: readonly GridRow[],
): void {
  const { host } = context;
  const before = seen.get(host);
  const now: Seen = {
    ids: rows.map((row) => row.id),
    layout: getLayout(context),
    selected: getSelectedId(host),
  };
  seen.set(host, now);
  const moved = before && before.ids.join() !== now.ids.join();
  const picked = now.selected && before?.selected !== now.selected;
  if (!moved && !picked) return;
  const focus = getFocus(host);
  if (picked && now.ids.includes(now.selected))
    getState(host).active = now.selected!;
  void host.updateComplete.then(() => {
    const id = now.selected;
    const hidden =
      id && !now.ids.includes(id) && !host.search.trim() && !isFiltering(host);
    if (hidden && (picked || before?.layout !== now.layout))
      return openRow(context, id);
    if (focus && before) updateFocus(context, focus, before);
    if (id && (picked || host.sorting?.scrollSelected))
      getElement(host, id)?.scrollIntoView({ block: 'nearest' });
  });
}

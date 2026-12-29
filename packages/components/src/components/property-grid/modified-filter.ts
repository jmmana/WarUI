/** `modifiedFilter`: only the changed rows, and what is said when it turns. */
import { getRegion } from './binding.js';
import { getState } from './grid-state.js';
import { getNearest } from './visibility.js';
import type { GridRow, PropertyRow } from './property-rows.js';
import type { WarPropertyModifiedFilter } from './reset-types.js';
import type { GridContext } from './features/grid.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** The mode of the last draw of each grid. */
const drawn = new WeakMap<WarPropertyGrid, WarPropertyModifiedFilter>();

/** `modifiedFilter`, `off` when it was never set. */
export const getFilterMode = (
  host: WarPropertyGrid,
): WarPropertyModifiedFilter => host.modifiedFilter ?? 'off';

/** True while the filter leaves rows out. */
export const isFiltering = (host: WarPropertyGrid): boolean =>
  getFilterMode(host) !== 'off';

/**
 * True when the filter shows the row. The row in use stays when it stops
 * matching, until the focus moves on or the filter is set again.
 */
export function isListed(host: WarPropertyGrid, row: PropertyRow): boolean {
  const mode = getFilterMode(host);
  if (mode === 'off') return true;
  if (mode !== 'dirty' && row.nonDefault) return true;
  if (mode !== 'nonDefault' && row.dirty) return true;
  const state = getState(host);
  // The tab stop alone is not the focus: without it the row may go.
  const focused = host.shadowRoot?.activeElement?.closest('[data-row]');
  return (
    drawn.get(host) === mode &&
    focused?.getAttribute('data-row') === row.id &&
    state.order.includes(row.id)
  );
}

/** Sets the mode; the same one again drops the rows it was keeping. */
export function applyModifiedFilter(
  context: GridContext,
  mode: WarPropertyModifiedFilter,
): void {
  drawn.delete(context.host);
  context.host.modifiedFilter = mode;
  context.host.requestUpdate();
  context.emit('filter-change', { modifiedFilter: mode });
}

/** After the mode turned: keeps the focus near and says how many show. */
export function handleFilterNews(
  context: GridContext,
  rows: readonly GridRow[],
): void {
  const { host } = context;
  const mode = getFilterMode(host);
  const before = drawn.get(host);
  drawn.set(host, mode);
  if (before === mode || (before === undefined && mode === 'off')) return;
  const state = getState(host);
  if (state.active && !rows.some((row) => row.id === state.active)) {
    const hadFocus = host.shadowRoot?.activeElement?.matches('[data-row]');
    state.active = getNearest(state.order, rows, state.active);
    if (hadFocus) state.pendingFocus = state.active;
  }
  const count = rows.filter((row) => row.kind === 'property').length;
  getRegion(host).announce(context.text('propertyGridFiltered', { count }));
}

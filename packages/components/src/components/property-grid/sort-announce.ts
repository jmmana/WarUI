/** Says in the live region how the rows are sorted now. */
import { getRegion } from './binding.js';
import type { GridContext } from './features/grid.js';
import type { GridRow } from './property-row.js';
import type { WarPropertyGrid } from './war-property-grid.js';

const said = new WeakMap<WarPropertyGrid, string>();

const MODES = {
  order: 'propertyGridByOrder',
  alphabetical: 'propertyGridByAlphabet',
  declaration: 'propertyGridByDeclaration',
  custom: 'propertyGridByRule',
} as const;

/**
 * With `sorting.announce`, one message for each new order or grouping. The
 * first draw is not news, and the region keeps only the last of quick changes.
 */
export function handleSortAnnouncement(
  { host, text }: GridContext,
  rows: readonly GridRow[],
): void {
  const { sorting } = host;
  const sortMode =
    host.view === 'alphabetical' ? 'alphabetical' : (host.sortMode ?? 'order');
  const direction = sorting?.direction ?? 'asc';
  const groupCount = rows.filter((row) => row.kind === 'category').length;
  const now = `${sortMode} ${direction} ${groupCount > 0}`;
  const before = said.get(host);
  said.set(host, now);
  if (!sorting?.announce || before === undefined || before === now) return;
  const values = {
    mode: text(MODES[sortMode]),
    direction: text(
      direction === 'desc' ? 'propertyGridDescending' : 'propertyGridAscending',
    ),
    groupCount,
  };
  getRegion(host).announce(
    sorting.announcement?.replace(
      /\{(mode|direction|groupCount)\}/g,
      (_, name: keyof typeof values) => String(values[name]),
    ) ?? text('propertyGridSorted', values),
  );
}

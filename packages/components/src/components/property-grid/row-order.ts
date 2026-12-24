/** The order of the rows that share a parent. */
import { devWarn } from '../../base/dev-warn.js';
import { getSortedSafely } from './sort-errors.js';
import { getLabelRanks } from './label-ranks.js';
import type { WarPropertySortMode } from './property-descriptor-types.js';
import type { Parent, PropertyRow, RowOptions } from './property-row.js';
import type { WarPropertySortItem, WarPropertySorting } from './sort-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

type Compare = (a: PropertyRow, b: PropertyRow) => number;

const declared = new WeakMap<PropertyRow, number>();
const warned = new WeakSet<WarPropertyGrid>();

/** Where a row was before it was sorted. */
export const getDeclaredIndex = (row: PropertyRow): number =>
  declared.get(row) ?? Number.MAX_VALUE;

/** -1 when `sorting.direction` turns the order round. */
export const getSign = (host: WarPropertyGrid): number =>
  host.sorting?.direction === 'desc' ? -1 : 1;

/** `sorting.locale` when the platform knows it, else the one of the grid. */
function getSortLocale({ host, locale }: RowOptions): string | undefined {
  const asked = host.sorting?.locale;
  if (!asked) return locale;
  try {
    if (Intl.Collator.supportedLocalesOf(asked).length) return asked;
  } catch {
    // Not a language tag at all.
  }
  devWarn(host.localName, `sorting.locale "${asked}" is not supported.`);
  return locale;
}

/** The collation of `sorting`, else of the locale of the grid. */
export function getCollator(
  options: RowOptions,
  defaults?: Intl.CollatorOptions,
): Intl.Collator {
  return new Intl.Collator(getSortLocale(options), {
    numeric: true,
    ...defaults,
    ...options.host.sorting?.collator,
  });
}

/** Numbers before texts, each among its own kind. */
export function computeKeyOrder(
  a: string | number,
  b: string | number,
  collator: Intl.Collator,
): number {
  if (typeof a === 'string')
    return typeof b === 'string' ? collator.compare(a, b) : 1;
  return typeof b === 'number' ? a - b : -1;
}

/** Missing and unreadable numbers have no rank. */
function getRank({ descriptor, label }: PropertyRow): number | undefined {
  const { order } = descriptor;
  if (order === undefined) return undefined;
  if (typeof order === 'number' && !Number.isNaN(order)) return order;
  devWarn('war-property-grid', `The order of "${label}" is not a number.`);
  return undefined;
}

/** By `order`; the rows without one stay where `unorderedPlacement` says. */
function computeByRank({ host }: RowOptions): Compare {
  const loose = host.sorting?.unorderedPlacement === 'start' ? -1 : 1;
  const sign = getSign(host);
  return (a, b) => {
    const x = getRank(a);
    const y = getRank(b);
    if (x === undefined) return y === undefined ? 0 : loose;
    return y === undefined ? -loose : (x - y) * sign || 0;
  };
}

/** What alphabetical order compares of a row; empty when there is nothing. */
function getSortKey(
  { host }: RowOptions,
  { descriptor, path, label }: PropertyRow,
): string | number {
  const key = host.sorting?.key;
  if (typeof key !== 'function') return label.trim();
  try {
    return key(descriptor, path.at(-1)!) ?? '';
  } catch {
    devWarn(host.localName, `sorting.key failed for "${label}".`);
    return '';
  }
}

/** Empty keys go last in both directions. */
function computeByName(
  options: RowOptions,
  rows: readonly PropertyRow[],
): Compare {
  const { host } = options;
  // Labels that differ only in case keep their declared order.
  const collator = getCollator(options, { sensitivity: 'accent' });
  const sign = getSign(host);
  const keys = new Map(rows.map((row) => [row, getSortKey(options, row)]));
  const parent = rows[0]?.path.slice(0, -1) ?? [];
  const id = JSON.stringify([parent, collator.resolvedOptions()]);
  const labels = [...keys.values()].filter((key) => typeof key === 'string');
  const ranks = getLabelRanks(host, id, labels, collator);
  return (a, b) => {
    const x = keys.get(a)!;
    const y = keys.get(b)!;
    if (x === '' || y === '') return Number(x === '') - Number(y === '');
    const order =
      typeof x === 'string' && typeof y === 'string'
        ? ranks.get(x)! - ranks.get(y)!
        : computeKeyOrder(x, y, collator);
    return order * sign || 0;
  };
}

const getSortItem = (row: PropertyRow): WarPropertySortItem => ({
  key: row.path.at(-1)!,
  path: row.path,
  label: row.label,
  category: row.descriptor.category,
  declarationIndex: getDeclaredIndex(row),
  descriptor: row.descriptor,
});

/** By a comparator; as declared when it throws. */
function getComparedRows(
  options: RowOptions,
  rows: PropertyRow[],
  comparator: NonNullable<WarPropertySorting['comparator']>,
): PropertyRow[] {
  const context = { collator: getCollator(options) };
  const sign = getSign(options.host);
  const start = performance.now();
  const sorted = getSortedSafely(
    options.host,
    comparator,
    rows,
    (a, b) => comparator(getSortItem(a), getSortItem(b), context) * sign || 0,
  );
  const time = Math.round(performance.now() - start);
  if (time > 200)
    devWarn(options.host.localName, `sorting.comparator took ${time} ms.`);
  return sorted;
}

/**
 * The rows with an `order` trade places among themselves; the others keep the
 * place where they were declared, inside their category.
 */
function getRankedInPlace(
  options: RowOptions,
  rows: PropertyRow[],
): PropertyRow[] {
  const grouped = options.host.groupByCategory !== false;
  const getBucket = ({ descriptor }: PropertyRow) =>
    grouped ? (descriptor.category ?? '') : '';
  const ranked = rows
    .filter((row) => getRank(row) !== undefined)
    .sort(computeByRank(options));
  return rows.map((row) => {
    if (getRank(row) === undefined) return row;
    const at = ranked.findIndex((one) => getBucket(one) === getBucket(row));
    return ranked.splice(at, 1)[0]!;
  });
}

/** Says once that a comparator waits for `sortMode: 'custom'`. */
function handleIdleComparator(host: WarPropertyGrid, mode: string): void {
  if (mode === 'custom' || !host.sorting?.comparator || warned.has(host))
    return;
  warned.add(host);
  devWarn(host.localName, 'sorting.comparator needs sortMode "custom".');
}

/** The mode of the children of a row, when they do not follow the grid. */
export function getChildMode(
  { host }: RowOptions,
  { path, childMode }: Parent,
): WarPropertySortMode | undefined {
  if (!path.length) return undefined;
  const fallback = host.sorting?.childMode;
  return childMode ?? (fallback === 'inherit' ? undefined : fallback);
}

/** `rows`, which come as declared, in the order of one `sortMode`. */
export function getRowsByMode(
  options: RowOptions,
  rows: PropertyRow[],
  mode: WarPropertySortMode,
  comparator: WarPropertySorting['comparator'],
): PropertyRow[] {
  if (mode === 'declaration') return rows;
  if (mode === 'alphabetical')
    return [...rows].sort(computeByName(options, rows));
  if (mode === 'custom')
    return comparator ? getComparedRows(options, rows, comparator) : rows;
  return options.host.sorting?.unorderedPlacement === 'byDeclaration'
    ? getRankedInPlace(options, rows)
    : [...rows].sort(computeByRank(options));
}

/** What the rows under `row` pass on: its `childSortMode`, else its own. */
export function getNextChildMode(
  { descriptor }: PropertyRow,
  { childMode }: Parent,
): WarPropertySortMode | undefined {
  const own = descriptor.childSortMode;
  return own && own !== 'inherit' ? own : childMode;
}

/** `discovery.order` wins over the view, and the view over `sortMode`. */
export function getSortedRows(
  options: RowOptions,
  rows: PropertyRow[],
  childMode?: WarPropertySortMode,
): PropertyRow[] {
  const { host } = options;
  rows.forEach((row, index) => declared.set(row, index));
  const chosen = host.discovery?.order;
  const mode = childMode ?? host.sortMode ?? 'order';
  // A mode of the children wins over the view.
  const view = childMode ? undefined : host.view;
  handleIdleComparator(
    host,
    host.sorting?.childMode === 'custom' ? 'custom' : mode,
  );
  if (chosen && chosen !== 'custom' && chosen !== 'alphabetical') return rows;
  const byName =
    chosen === 'alphabetical' || (!chosen && view === 'alphabetical');
  // A `discovery.order` of `custom` leaves the order to the discovery.
  const by = byName ? 'alphabetical' : chosen ? 'order' : mode;
  return getRowsByMode(options, rows, by, host.sorting?.comparator);
}

/** The rows to show: which properties, in what order and with what state. */
import { getPath, resolveKey } from './object-path.js';
import { formatScalar, resolveType } from './property-infer.js';
import { getKeys } from './discovery.js';
import type { WarPropertyDescriptor } from './property-grid-types.js';
import {
  createPropertyRow,
  getDescriptor,
  getFlag,
  type Parent,
  type PropertyRow,
  type RowOptions,
  type GridRow,
} from './property-row.js';
import { getGroupedRows } from './row-grouping.js';

export type {
  CategoryRow,
  GridRow,
  PropertyRow,
  RowOptions,
} from './property-row.js';

const isShown = (d: WarPropertyDescriptor, values: readonly object[]) =>
  !d.hidden && values.every((object) => getFlag(d.visibleWhen, object, true));

/** Keys present in every object, with the same type in each. */
function getSharedKeys(options: RowOptions, parent: Parent): string[] {
  const [first, ...others] = parent.values;
  if (!first) return [];
  const list = (object: object) =>
    getKeys(object, parent.descriptors, options.host.discovery);
  if (options.host.multiMode === 'union')
    return [...new Set(parent.values.flatMap(list))];
  return list(first).filter((key) => {
    const descriptor = getDescriptor(parent, key);
    const type = resolveType(descriptor, getPath(first, [key]));
    return others.every(
      (object) =>
        list(object).includes(key) &&
        resolveType(descriptor, getPath(object, [key])) === type,
    );
  });
}

/** The rows of the direct children, ordered; arrays keep their order. */
function createChildRows(options: RowOptions, parent: Parent): PropertyRow[] {
  const array = Array.isArray(parent.values[0]);
  const keys = array
    ? // `from` also visits the holes of a sparse array.
      Array.from(parent.values[0] as unknown[], (_, index) => String(index))
    : getSharedKeys(options, parent).filter((key) =>
        isShown(getDescriptor(parent, key), parent.values),
      );
  const rows = keys.map((key, index) => {
    const row = createPropertyRow(options, parent, key);
    return array ? { ...row, item: { index, length: keys.length } } : row;
  });
  return array ? rows : sortRows(options, rows);
}

/** `discovery.order` wins over the view and the descriptors' `order`. */
function sortRows(options: RowOptions, rows: PropertyRow[]): PropertyRow[] {
  const { host, locale } = options;
  const chosen = host.discovery?.order;
  if (chosen && chosen !== 'custom' && chosen !== 'alphabetical') return rows;
  if (chosen === 'alphabetical' || (!chosen && host.view === 'alphabetical')) {
    const collator = new Intl.Collator(locale, { numeric: true });
    return rows.sort((a, b) => collator.compare(a.label, b.label));
  }
  const order = (row: PropertyRow) =>
    row.descriptor.order ?? Number.MAX_SAFE_INTEGER;
  return rows.sort((a, b) => order(a) - order(b));
}

const formatFolded = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

function isMatch(row: PropertyRow, term: string): boolean {
  const scalar = formatScalar(row.value);
  return [
    row.label,
    String(resolveKey(row.path.at(-1)!)),
    row.descriptor.description ?? '',
    scalar,
  ].some((part) => formatFolded(part).includes(term));
}

/** A row followed by its visible descendants; empty when a search drops it. */
function createBranch(
  options: RowOptions,
  parent: Parent,
  row: PropertyRow,
  term: string,
): PropertyRow[] {
  const found = !term || isMatch(row, term);
  const open = row.expandable && (row.expanded || options.all || Boolean(term));
  if (!open) return found ? [row] : [];
  const values = parent.values.map(
    (object) => getPath(object, [row.path[row.path.length - 1]!]) as object,
  );
  const next: Parent = {
    path: row.path,
    values,
    descriptors: row.descriptor.properties,
    items: row.type === 'array' ? (row.descriptor.items ?? {}) : undefined,
    level: row.level + 1,
    readOnly: row.locked,
    mode: row.inherited,
    ancestors: new Set([...parent.ancestors, ...values]),
  };
  // A matching parent keeps all its children.
  const inner = found && term ? '' : term;
  const children = createChildRows(options, next).flatMap((child) =>
    createBranch(options, next, child, inner),
  );
  if (!found && !children.length) return [];
  return [{ ...row, expanded: row.expanded || Boolean(term) }, ...children];
}

/** Every row that the grid shows now, top to bottom. */
export function createRows(options: RowOptions): GridRow[] {
  const { host, state } = options;
  if (!state.targets.length) return [];
  const root: Parent = {
    path: [],
    values: state.targets,
    descriptors: host.descriptors,
    level: 1,
    readOnly: false,
    ancestors: new Set(state.targets),
  };
  const term = options.all ? '' : formatFolded(host.search.trim());
  const groups = createChildRows(options, root)
    .map((row) => createBranch(options, root, row, term))
    .filter((group) => group.length);
  const grouped =
    host.view !== 'alphabetical' &&
    groups.some((group) => group[0]!.descriptor.category);
  return grouped ? getGroupedRows(options, groups, term) : groups.flat();
}

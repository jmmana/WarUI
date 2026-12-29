/** The rows to show: which properties, in what order and with what state. */
import { formatFolded } from './search-match.js';
import { getResettableKeys } from './unset.js';
import { isFiltering, isListed } from './modified-filter.js';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { emitWarningOnce } from './binding.js';
import { getPath, resolveKey } from './object-path.js';
import { createMapToken } from './builtins.js';
import { createComputedRows } from './computed-rows.js';
import { createStatusRow } from './lazy-rows.js';
import { getLoader } from './lazy-values.js';
import { formatScalar, resolveType } from './property-infer.js';
import { getKeys } from './discovery.js';
import {
  createPropertyRow,
  type Parent,
  type PropertyRow,
  type RowOptions,
  type GridRow,
} from './property-row.js';
import type { WarPropertyGrid } from './war-property-grid.js';
import { getGroupedRows, isGrouped } from './row-grouping.js';
import { getPinnedFirst, getPinnedKeys } from './pinning.js';
import { getHeldRows } from './sort-hold.js';
import { getChildMode, getNextChildMode, getSortedRows } from './row-order.js';
import { getChildDescriptor, getHostDescriptors } from './host-descriptors.js';
import { isIncluded } from './inference-rules.js';
import { getListedChildren, type Child } from './root-rows.js';
import { isShown } from './visibility.js';
import { getRowId } from './grid-state.js';

export type {
  CategoryRow,
  GridRow,
  PropertyRow,
  RowOptions,
} from './property-row.js';

/** Keys present in every object, with the same type in each. */
function getSharedKeys(options: RowOptions, parent: Parent): string[] {
  const [first, ...others] = parent.values;
  if (!first) return [];
  const list = (object: object) =>
    getKeys(object, parent.descriptors, options.host.discovery);
  const union = options.host.multiMode === 'union';
  if (!others.length) return list(first);
  // The object named by `declarationOrder` puts its keys first.
  const at = options.host.sorting?.declarationOrder;
  const lead = typeof at === 'number' ? parent.values[at] : undefined;
  const all = new Set(
    (lead ? [lead, ...parent.values] : parent.values).flatMap(list),
  );
  if (union) return [...all];
  return [...all].filter((key) => {
    const descriptor = getChildDescriptor(options.host, parent, key);
    const type = resolveType(descriptor, getPath(first, [key]));
    return parent.values.every(
      (object) =>
        list(object).includes(key) &&
        resolveType(descriptor, getPath(object, [key])) === type,
    );
  });
}

/** The keys of an array, a Map or a Set, in their own order. */
function getItemKeys(values: unknown): string[] | undefined {
  // `from` also visits the holes of a sparse array.
  if (Array.isArray(values))
    return Array.from(values, (_, index) => String(index));
  if (values instanceof Set)
    return Array.from(values, (_, index) => String(index));
  if (values instanceof Map)
    return Array.from((values as Map<unknown, unknown>).keys(), createMapToken);
  return undefined;
}

/**
 * Functions and symbols are left out unless a descriptor names them; with
 * `inferDescriptors` false, so is every other key without one.
 */
function isWanted(host: WarPropertyGrid, parent: Parent, key: string): boolean {
  // Without a list, `inferDescriptors` is off only when it says so.
  const infer = host.inferDescriptors;
  if (parent.descriptors && Object.hasOwn(parent.descriptors, key)) return true;
  return infer !== false && isIncluded(host, key);
}

/** The keys a parent has, and where each one lives. */
function getChildren(options: RowOptions, parent: Parent): Child[] {
  const listed = getItemKeys(parent.values[0]);
  if (listed) return listed.map((key) => ({ parent, key }));
  const { keys } = getHostDescriptors(options.host);
  // Decorated fields are a list too.
  const { inferDescriptors } = options.host;
  if (parent.path.length || !keys)
    return getResettableKeys(
      options.host,
      getSharedKeys(options, parent),
      parent.descriptors,
    )
      .filter((key) => isWanted(options.host, parent, key))
      .map((key) => ({ parent, key }));
  const others = inferDescriptors
    ? getSharedKeys(options, parent).filter((key) =>
        isWanted(options.host, parent, key),
      )
    : [];
  return getListedChildren(parent, keys, others);
}

/** The row of a child, or nothing when a rule hides it. */
function createChild(options: RowOptions, { parent, key }: Child) {
  const descriptor = getChildDescriptor(options.host, parent, key);
  const shown = isShown(descriptor, parent.values);
  const path = [...parent.path, key];
  options.seen?.set(getRowId(path), { path, shown });
  if (!shown && (options.all || !options.host.showHiddenProperties)) return [];
  const row = createPropertyRow(options, parent, key);
  return [shown ? row : { ...row, hidden: true }];
}

/** In dev mode, says once that two rows of a parent read the same. */
function handleSameLabels(
  { host, state, all }: RowOptions,
  rows: PropertyRow[],
): PropertyRow[] {
  if (all || !isDevMode()) return rows;
  const seen = new Set<string>();
  for (const { label } of rows) {
    if (seen.has(label))
      emitWarningOnce(state, host, `Two properties are called "${label}".`);
    seen.add(label);
  }
  return rows;
}

/** The rows of the direct children, ordered; arrays keep their order. */
function createChildRows(options: RowOptions, parent: Parent): PropertyRow[] {
  const items = getItemKeys(parent.values[0]);
  if (!items)
    return getHeldRows(
      options,
      getSortedRows(
        options,
        handleSameLabels(
          options,
          getChildren(options, parent).flatMap((c) => createChild(options, c)),
        ),
        getChildMode(options, parent),
      ),
    );
  const array = Array.isArray(parent.values[0]);
  return items.map((key, index) => {
    const row = createPropertyRow(options, parent, key);
    // Items of a list as the edited value are rows, with no list actions.
    const isItem = array && parent.path.length > 0;
    return isItem ? { ...row, item: { index, length: items.length } } : row;
  });
}

type SearchOptions = WarPropertyGrid['searchOptions'];

function isMatch(
  row: PropertyRow,
  term: string,
  options: SearchOptions = {},
  locale = 'en',
): boolean {
  if (options.matcher) return options.matcher(row.path.join('.'), term);
  const { matchFields, descriptions = true } = options;
  const parts = {
    label: row.label,
    identifier: String(resolveKey(row.path.at(-1)!)),
    description: (descriptions && row.descriptor.description) || '',
    value: formatScalar(row.value),
  };
  const wanted = formatFolded(term, locale, options);
  return (matchFields ?? (Object.keys(parts) as (keyof typeof parts)[])).some(
    (name) => formatFolded(parts[name], locale, options).includes(wanted),
  );
}

/** A value that is one of its own parents: it opens a level at a time. */
function handleLink({ host }: RowOptions, { path }: PropertyRow): void {
  devWarn(host.localName, `Circular reference at "${path.join('.')}".`);
}

/** Opens a row with `expanded` the first time it is seen. */
function applyInitialOpen({ state }: RowOptions, row: PropertyRow): void {
  if (!row.descriptor.expanded || state.initial.has(row.id)) return;
  state.initial.add(row.id);
  if (row.expandable) state.open.add(row.id);
}

/** What the children of an open `row` take from it. */
function createNextParent(
  parent: Parent,
  row: PropertyRow,
  values: readonly object[],
): Parent {
  return {
    path: row.path,
    values,
    descriptors: row.descriptor.properties,
    items: row.type === 'array' ? (row.descriptor.items ?? {}) : undefined,
    itemLabel: row.descriptor.itemLabel,
    level: row.level + 1,
    childMode: getNextChildMode(row, parent),
    readOnly: row.locked,
    mode: row.inherited,
    ancestors: new Map([
      ...parent.ancestors,
      ...values.map((value) => [value, row.path] as const),
    ]),
  };
}

/** A row followed by its visible descendants; empty when a search drops it. */
function createBranch(
  options: RowOptions,
  parent: Parent,
  row: PropertyRow,
  term: string,
): PropertyRow[] {
  const matched =
    !term || isMatch(row, term, options.host.searchOptions, options.locale);
  const found = matched && (options.all || isListed(options.host, row));
  const searching =
    Boolean(term) || (!options.all && isFiltering(options.host));
  // Around a cycle only what is open, or a few levels for "expand all".
  const follows = !row.link || (options.cycleDepth ?? 0) > row.level;
  applyInitialOpen(options, row);
  const open =
    row.expandable &&
    (options.state.open.has(row.id) || (follows && (options.all || searching)));
  if (row.link) handleLink(options, row);
  if (!open) return found ? [row] : [];
  const load = getLoader(row.descriptor)
    ? options.state.loads.get(row.id)
    : null;
  if (load !== null && load?.status !== 'done')
    return options.all ? [row] : [row, createStatusRow(options, row, load)];
  const values = load
    ? [load.value as object]
    : parent.values.map(
        (object) => getPath(object, [row.path.at(-1)!]) as object,
      );
  const next = createNextParent(parent, row, values);
  // A matching parent keeps all its children.
  const inner = matched && term ? '' : term;
  const children = createChildRows(options, next).flatMap((child) =>
    createBranch(options, next, child, inner),
  );
  if (!found && !children.length) return [];
  return [
    { ...row, expanded: options.state.open.has(row.id) || searching },
    ...children,
  ];
}

/** Every row that the grid shows now, top to bottom. */
export function createRows(options: RowOptions): GridRow[] {
  const { host, state } = options;
  if (!state.targets.length) return [];
  const root: Parent = {
    path: [],
    values: state.targets,
    descriptors: getHostDescriptors(host).map,
    level: 1,
    readOnly: false,
    ancestors: new Map(state.targets.map((target) => [target, []])),
  };
  const term = options.all ? '' : host.search.trim();
  const top = createChildRows(options, root);
  const groups = top
    .map((row) => createBranch(options, root, row, term))
    .filter((group) => group.length);
  const pins = getPinnedKeys(options, top);
  const listed = isGrouped(options, groups)
    ? getGroupedRows(options, groups, term, top, pins)
    : getPinnedFirst(pins, groups).flat();
  const computed = createComputedRows(options).filter(
    (row) =>
      (!term ||
        isMatch(row, term, options.host.searchOptions, options.locale)) &&
      (options.all || isListed(host, row)),
  );
  return [...listed, ...computed];
}

/** The rows to show: which properties, in what order and with what state. */
import { isEditableObject, isEqual, getPath } from './object-path.js';
import {
  formatKey,
  isGetterOnly,
  isOpaque,
  formatScalar,
  getKeys,
  resolveType,
} from './property-infer.js';
import type {
  WarPropertyDescriptor,
  WarPropertyDescriptors,
} from './property-grid-types.js';
import { getRowId, type GridState } from './grid-state.js';
import { getValueMessage, type Translate } from './property-validation.js';
import type { WarPropertyGrid } from './war-property-grid.js';
import { getGroupedRows } from './row-grouping.js';

export interface PropertyRow {
  readonly kind: 'property';
  readonly id: string;
  readonly path: readonly string[];
  readonly label: string;
  readonly level: number;
  readonly descriptor: WarPropertyDescriptor;
  readonly type: string;
  /** The value of the first object. */
  readonly value: unknown;
  readonly mixed: boolean;
  readonly readOnly: boolean;
  readonly expandable: boolean;
  readonly expanded: boolean;
  readonly circular: boolean;
  readonly changed: boolean;
  readonly message: string;
  /** Position in the parent array, when it is an item of one. */
  readonly item?: { readonly index: number; readonly length: number };
}

export interface CategoryRow {
  readonly kind: 'category';
  readonly id: string;
  readonly label: string;
  readonly level: 1;
  readonly expanded: boolean;
  readonly count: number;
}

export type GridRow = PropertyRow | CategoryRow;

export interface RowOptions {
  readonly host: WarPropertyGrid;
  readonly state: GridState;
  readonly locale: string;
  readonly text: Translate;
  /** Lists also what is closed or filtered out: for validation. */
  readonly all?: boolean;
}

/** Where the children of a row, or the top properties, come from. */
interface Parent {
  readonly path: readonly string[];
  readonly values: readonly object[];
  readonly descriptors: WarPropertyDescriptors | undefined;
  readonly items?: WarPropertyDescriptor;
  readonly level: number;
  readonly readOnly: boolean;
  readonly ancestors: ReadonlySet<unknown>;
}

const MAX_DEPTH = 16;

const getFlag = (
  test: ((object: object) => boolean) | undefined,
  object: object,
  fallback: boolean,
): boolean => {
  if (!test) return fallback;
  try {
    return Boolean(test(object));
  } catch {
    return fallback;
  }
};

const isShown = (d: WarPropertyDescriptor, values: readonly object[]) =>
  !d.hidden && values.every((object) => getFlag(d.visibleWhen, object, true));

function isReadOnly(
  descriptor: WarPropertyDescriptor,
  parent: Parent,
  key: string,
): boolean {
  const { readOnly } = descriptor;
  return (
    parent.readOnly ||
    parent.values.some(
      (object) =>
        isGetterOnly(object, key) ||
        (typeof readOnly === 'function'
          ? getFlag(readOnly, object, true)
          : Boolean(readOnly)),
    )
  );
}

/** True when the value differs from its default, or from the one given. */
function isChanged(
  options: RowOptions,
  path: readonly string[],
  descriptor: WarPropertyDescriptor,
  values: readonly unknown[],
): boolean {
  return values.some((value, index) => {
    const base =
      descriptor.defaultValue !== undefined
        ? descriptor.defaultValue
        : getPath(options.state.baselines[index], path);
    return !isEqual(value, base);
  });
}

const getDescriptor = (parent: Parent, key: string): WarPropertyDescriptor =>
  parent.items ??
  (parent.descriptors && Object.hasOwn(parent.descriptors, key)
    ? parent.descriptors[key]!
    : {});

/** The message of the first object whose value breaks a constraint. */
function getBrokenMessage(
  options: RowOptions,
  parent: Parent,
  descriptor: WarPropertyDescriptor,
  values: readonly unknown[],
): string {
  let broken = '';
  values.some((other, i) => {
    const object = parent.values[i]!;
    broken = getValueMessage(other, descriptor, object, options.text);
    return broken;
  });
  return broken;
}

/** The row of one property of the parent objects. */
function createPropertyRow(
  options: RowOptions,
  parent: Parent,
  key: string,
): PropertyRow {
  const descriptor = getDescriptor(parent, key);
  const path = [...parent.path, key];
  const id = getRowId(path);
  const values = parent.values.map((object) => getPath(object, [key]));
  const value = values[0];
  const type = isOpaque(value) ? 'opaque' : resolveType(descriptor, value);
  const mixed = values.some((other) => !isEqual(other, value));
  const circular = parent.ancestors.has(value) && typeof value === 'object';
  const multiple = parent.values.length > 1;
  const expandable =
    !circular &&
    path.length < MAX_DEPTH &&
    ((type === 'object' && values.every(isEditableObject)) ||
      (type === 'array' && !multiple && Array.isArray(value)));
  const readOnly =
    isReadOnly(descriptor, parent, key) || type === 'opaque' || circular;
  const draft = options.state.drafts.get(id);
  const broken = getBrokenMessage(options, parent, descriptor, values);
  return {
    kind: 'property',
    id,
    path,
    label: parent.items
      ? (descriptor.label ?? `[${key}]`)
      : (descriptor.label ?? formatKey(key)),
    level: parent.level,
    descriptor,
    type,
    value,
    mixed,
    readOnly,
    expandable,
    expanded: expandable && options.state.open.has(id),
    circular,
    changed: isChanged(options, path, descriptor, values),
    message: draft?.message ?? broken,
  };
}

/** Keys present in every object, with the same type in each. */
function getSharedKeys(parent: Parent): string[] {
  const [first, ...others] = parent.values;
  if (!first) return [];
  return getKeys(first, parent.descriptors).filter((key) => {
    const descriptor = getDescriptor(parent, key);
    const type = resolveType(descriptor, getPath(first, [key]));
    return others.every(
      (object) =>
        getKeys(object, parent.descriptors).includes(key) &&
        resolveType(descriptor, getPath(object, [key])) === type,
    );
  });
}

/** The rows of the direct children, ordered; arrays keep their order. */
function createChildRows(options: RowOptions, parent: Parent): PropertyRow[] {
  const array = Array.isArray(parent.values[0]);
  const keys = array
    ? (parent.values[0] as unknown[]).map((_, index) => String(index))
    : getSharedKeys(parent).filter((key) =>
        isShown(getDescriptor(parent, key), parent.values),
      );
  const rows = keys.map((key, index) => {
    const row = createPropertyRow(options, parent, key);
    return array ? { ...row, item: { index, length: keys.length } } : row;
  });
  if (array) return rows;
  if (options.host.view === 'alphabetical') {
    const collator = new Intl.Collator(options.locale, { numeric: true });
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
    row.path[row.path.length - 1]!,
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
    readOnly: row.readOnly,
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

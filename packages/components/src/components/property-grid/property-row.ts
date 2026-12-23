/** One property row: its value, type, state and message. */
import { isEqual, getPath, resolveKey } from './object-path.js';
import {
  findAccessor,
  formatName,
  formatScalar,
} from './property-infer.js';
import { getRowType, getShape } from './row-shape.js';
import type {
  WarPropertyBindingMode,
  WarPropertyDescriptor,
  WarPropertyDescriptors,
} from './property-grid-types.js';
import { getRowId, type GridState } from './grid-state.js';
import { getValueMessage, type Translate } from './property-validation.js';
import { isHeld } from './refresh.js';
import type { WarPropertyGrid } from './war-property-grid.js';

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
  /** Read only by itself, not because of the binding mode. */
  readonly locked: boolean;
  /** A `bindingMode` set on this property or above it. */
  readonly inherited?: WarPropertyBindingMode;
  /** Read through a getter: shown as computed when it has no setter. */
  readonly computed: boolean;
  readonly mode: WarPropertyBindingMode;
  readonly expandable: boolean;
  readonly expanded: boolean;
  readonly circular: boolean;
  /** Waiting for `apply()`. */
  readonly pending: boolean;
  /** Waiting for `beforeChange`. */
  readonly busy: boolean;
  readonly changed: boolean;
  readonly message: string;
  /** A computed row that was just worked out again. */
  readonly recomputed?: boolean;
  /** The row this circular value points back to. */
  readonly link?: readonly string[];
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
export interface Parent {
  readonly path: readonly string[];
  readonly values: readonly object[];
  readonly descriptors: WarPropertyDescriptors | undefined;
  readonly items?: WarPropertyDescriptor;
  readonly level: number;
  readonly readOnly: boolean;
  /** Inherited `bindingMode`, when a property above set its own. */
  readonly mode?: WarPropertyBindingMode;
  /** The objects above, with the path of each. */
  readonly ancestors: ReadonlyMap<unknown, readonly string[]>;
}



export const getFlag = (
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

function isLocked(
  descriptor: WarPropertyDescriptor,
  parent: Parent,
  key: string,
): boolean {
  const { readOnly } = descriptor;
  return (
    parent.readOnly ||
    parent.values.some((object) => {
      if (object instanceof Set) return false;
      if (object instanceof Map)
        return typeof resolveKey(key) === 'object';
      const accessor = findAccessor(object, key);
      return (
        (accessor !== undefined && !accessor.set) ||
        (typeof readOnly === 'function'
          ? getFlag(readOnly, object, true)
          : Boolean(readOnly))
      );
    })
  );
}

const firsts = new WeakMap<GridState['baselines'][number], Map<string, unknown>>();

/**
 * The value as given: from the copy of the object, or, when a copy cannot be
 * read (private fields), the first value seen.
 */
export function getOriginal(
  state: GridState,
  index: number,
  path: readonly string[],
  current: unknown,
): unknown {
  const baseline = state.baselines[index]!;
  try {
    path.reduce<unknown>(
      (node, key) => (node as Record<PropertyKey, unknown>)[resolveKey(key)],
      baseline,
    );
    return getPath(baseline, path);
  } catch {
    let seen = firsts.get(baseline);
    if (!seen) firsts.set(baseline, (seen = new Map()));
    const id = getRowId(path);
    if (!seen.has(id)) seen.set(id, current);
    return seen.get(id);
  }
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
        : getOriginal(options.state, index, path, value);
    return !isEqual(value, base);
  });
}

export const getDescriptor = (parent: Parent, key: string): WarPropertyDescriptor =>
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

/** True when reading the property throws, as a broken getter does. */
function isUnreadable(object: object, key: string): boolean {
  try {
    void (object as Record<PropertyKey, unknown>)[resolveKey(key)];
    return false;
  } catch {
    return true;
  }
}

/** The values a row shows; `oneWayToSource` keeps what it first read. */
function getShownValues(
  options: RowOptions,
  parent: Parent,
  key: string,
  id: string,
  mode: WarPropertyBindingMode,
): readonly unknown[] {
  const read = () => parent.values.map((object) => getPath(object, [key]));
  if (mode !== 'oneWayToSource' && !isHeld(options.host)) return read();
  const { sent } = options.state;
  // Kept values are not read from the object again.
  if (sent.has(id)) return parent.values.map(() => sent.get(id));
  const values = read();
  const [first] = values;
  if (typeof first !== 'object' || first === null) sent.set(id, first);
  return values;
}

/** The row of one property of the parent objects. */
export function createPropertyRow(
  options: RowOptions,
  parent: Parent,
  key: string,
): PropertyRow {
  const descriptor = getDescriptor(parent, key);
  const path = [...parent.path, key];
  const id = getRowId(path);
  const own = descriptor.bindingMode ?? parent.mode;
  const mode = own ?? options.host.bindingMode;
  const failed =
    !options.state.sent.has(id) &&
    parent.values.some((object) => isUnreadable(object, key));
  const stored = getShownValues(options, parent, key, id, mode);
  const waiting = options.state.pending.get(id);
  const values = waiting ? stored.map(() => waiting.value) : stored;
  const load = options.state.loads.get(id);
  const value = load?.status === 'done' ? load.value : values[0];
  const type = failed ? 'opaque' : getRowType(options.host, descriptor, value);
  const mixed = values.some((other) => !isEqual(other, values[0]));
  const shape = getShape(options.host, parent, path, type, values);
  const { circular } = shape;
  const expandable = descriptor.load ? true : shape.expandable;
  const locked =
    isLocked(descriptor, parent, key) || type === 'opaque' || circular;
  const draft = options.state.drafts.get(id);
  const broken = failed
    ? options.text('propertyGridReadError')
    : getBrokenMessage(options, parent, descriptor, values) ||
      (circular && options.host.cycles === 'error'
        ? options.text('propertyGridCircular')
        : value instanceof WeakMap
          ? options.text('propertyGridWeakMap')
          : '');
  return {
    kind: 'property',
    id,
    path,
    label: parent.items
      ? (descriptor.label ?? `[${key}]`)
      : (descriptor.label ?? formatName(key)),
    level: parent.level,
    descriptor,
    type,
    value,
    mixed,
    readOnly: locked || mode === 'oneWay',
    locked,
    computed: parent.values.some(
      (object) => findAccessor(object, key)?.get !== undefined,
    ),
    mode,
    inherited: own,
    expandable,
    pending: Boolean(waiting),
    busy: options.state.busy.has(id),
    expanded: expandable && options.state.open.has(id),
    circular,
    link: circular ? shape.link : undefined,
    changed: !descriptor.load && isChanged(options, path, descriptor, values),
    message: draft?.message ?? broken,
  };
}


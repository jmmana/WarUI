/** One property row: its value, type, state and message. */
import { isEqual } from './object-path.js';
import { formatName } from './property-infer.js';
import { getRowType, getShape } from './row-shape.js';
import type {
  WarPropertyBindingMode,
  WarPropertyDescriptor,
  WarPropertyDescriptors,
} from './property-grid-types.js';
import { getRowId, type GridState } from './grid-state.js';
import { type Translate } from './property-validation.js';
import { getLoader } from './lazy-values.js';
import type { WarPropertyGrid } from './war-property-grid.js';
import {
  isLocked,
  isChanged,
  getDescriptor,
  getBrokenMessage,
  hasGetter,
  getTypeMessage,
  getRowValues,
} from './row-facts.js';
export { getDescriptor, getOriginal } from './row-facts.js';
/** One property row: its value, type, state and message. */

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
  /** The row above this one that holds the same object. */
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
  /** With `all`, how deep cycles are followed. */
  readonly cycleDepth?: number;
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

/** A descriptor flag, fixed or worked out from the object. */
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

/** The row of one property of the parent objects. */
export function createPropertyRow(
  options: RowOptions,
  parent: Parent,
  key: string,
): PropertyRow {
  const descriptor = getDescriptor(parent, key);
  const read = getRowValues(options, parent, key, descriptor);
  const { path, id, own, mode, values, value, isFailed, isWaiting } = read;
  const type = isFailed
    ? 'opaque'
    : getRowType(options.host, descriptor, value);
  const mixed = values.some((other) => !isEqual(other, values[0]));
  const shape = getShape(options.host, parent, path, type, values);
  const { circular } = shape;
  const lazy = Boolean(getLoader(descriptor));
  const expandable = lazy || shape.expandable;
  const locked =
    isLocked(descriptor, parent, key) || type === 'opaque' || circular;
  const draft = options.state.drafts.get(id);
  const broken = isFailed
    ? options.text('propertyGridReadError')
    : getBrokenMessage(options, parent, descriptor, values) ||
      getTypeMessage(options, value, circular);
  return {
    kind: 'property',
    id,
    path,
    label: descriptor.label ?? (parent.items ? `[${key}]` : formatName(key)),
    level: parent.level,
    descriptor,
    type,
    value,
    mixed,
    readOnly: locked || mode === 'oneWay',
    locked,
    computed: hasGetter(parent, key),
    mode,
    inherited: own,
    expandable,
    pending: isWaiting,
    busy: options.state.busy.has(id),
    expanded: expandable && options.state.open.has(id),
    circular,
    link: shape.link,
    changed: !lazy && isChanged(options, path, descriptor, values),
    message: draft?.message ?? broken,
  };
}

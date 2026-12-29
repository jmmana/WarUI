/** One property row: its value, type, state and message. */
import { isBlockedKey, isEqual } from './object-path.js';
import type { EffectiveDescriptor } from './constraints.js';
import { getChildDescriptor } from './host-descriptors.js';
import { formatLabel } from './inference-rules.js';
import { getRowType, getShape } from './row-shape.js';
import type { WarPropertySortMode } from './property-descriptor-types.js';
import type {
  WarPropertyBindingMode,
  WarPropertyDescriptor,
  WarPropertyDescriptors,
} from './property-grid-types.js';
import type { GridState } from './grid-state.js';
import type { Seen } from './visibility.js';
import { type Translate } from './property-validation.js';
import { getLoader } from './lazy-values.js';
import { formatSummary } from './summary.js';
import type { WarPropertyGrid } from './war-property-grid.js';
import {
  isLocked,
  getBrokenMessage,
  hasGetter,
  getTypeMessage,
  getRowValues,
} from './row-facts.js';
import { getRowMarks } from './row-state.js';
export { getFlag, getOriginal } from './row-facts.js';
/** One property row: its value, type, state and message. */

export interface PropertyRow {
  readonly kind: 'property';
  readonly id: string;
  readonly path: readonly string[];
  readonly label: string;
  readonly level: number;
  readonly descriptor: EffectiveDescriptor;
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
  /** Not in the object: it shows the default it inherits. */
  readonly unset?: boolean;
  /** Set, and a reset in `unset` mode takes its key away. */
  readonly removable?: boolean;
  /** Away from the declared default. */
  readonly nonDefault?: boolean;
  /** Away from the value given, or marked. */
  readonly dirty?: boolean;
  /** With several objects: how many are away from the default or edited. */
  readonly modifiedOn?: number;
  readonly message: string;
  /** Held on top by `sorting.pinned`. */
  readonly pinned?: boolean;
  /** Hidden by a rule, shown by `showHiddenProperties`. */
  readonly hidden?: boolean;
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
  /** The category as the descriptors give it; `label` may be translated. */
  readonly name: string;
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
  /** Filled with whether each row a descriptor may hide is shown. */
  readonly seen?: Seen;
  /** With `all`, how deep cycles are followed. */
  readonly cycleDepth?: number;
}

/** Where the children of a row, or the top properties, come from. */
export interface Parent {
  readonly path: readonly string[];
  readonly values: readonly object[];
  readonly descriptors: WarPropertyDescriptors | undefined;
  readonly items?: WarPropertyDescriptor;
  /** `itemLabel` of the array these are the items of. */
  readonly itemLabel?: WarPropertyDescriptor['itemLabel'];
  readonly level: number;
  /** `childSortMode` of the nearest row above that sets one. */
  readonly childMode?: WarPropertySortMode;
  readonly readOnly: boolean;
  /** Inherited `bindingMode`, when a property above set its own. */
  readonly mode?: WarPropertyBindingMode;
  /** The objects above, with the path of each. */
  readonly ancestors: ReadonlyMap<unknown, readonly string[]>;
}

/** `itemLabel` of an item, else its position. */
function getItemName(parent: Parent, key: string, value: unknown): string {
  const { itemLabel } = parent;
  const named = itemLabel ? formatSummary(itemLabel, value, Number(key)) : '';
  return named.trim() || `[${key}]`;
}

/** The label of a key whose descriptor gives none. */
function getKeyLabel(
  options: RowOptions,
  parent: Parent,
  key: string,
  value: unknown,
): string {
  if (parent.items) return getItemName(parent, key, value);
  return formatLabel(options.host, key, [...parent.path, key]);
}

/** The row of one property of the parent objects. */
export function createPropertyRow(
  options: RowOptions,
  parent: Parent,
  key: string,
): PropertyRow {
  const descriptor = getChildDescriptor(options.host, parent, key);
  const read = getRowValues(options, parent, key, descriptor);
  const { path, id, own, mode, values, value, isFailed, isWaiting } = read;
  const type = isFailed
    ? 'opaque'
    : getRowType(options.host, descriptor, value);
  const mixed = values.some((other) => !isEqual(other, values[0]));
  const shape = getShape(options.host, parent, path, type, values);
  const { circular } = shape;
  const lazy = Boolean(getLoader(descriptor));
  const expandable = !isBlockedKey(key) && (lazy || shape.expandable);
  const locked =
    isLocked(descriptor, parent, key) || type === 'opaque' || circular;
  const label = descriptor.label ?? getKeyLabel(options, parent, key, value);
  const draft = options.state.drafts.get(id);
  const broken = isFailed
    ? options.text('propertyGridReadError')
    : getBrokenMessage(options, parent, descriptor, values, label, path) ||
      getTypeMessage(options, value, circular);
  return {
    kind: 'property',
    id,
    path,
    label,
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
    busy: options.state.busy.has(id) || options.state.sending.has(id),
    expanded: expandable && options.state.open.has(id),
    circular,
    link: shape.link,
    changed: false,
    ...(!lazy && getRowMarks(options, path, id, descriptor, values)),
    message: draft?.message ?? broken,
  };
}

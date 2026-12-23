import { defineWarElement } from '../../base/registration.js';
import { WarButtonGroup, type WarButtonGroupAction, type WarButtonGroupActionSettled, type WarButtonGroupChange, type WarButtonGroupLimit, type WarButtonGroupMenuToggle, type WarButtonGroupOverflowChange, type WarButtonGroupResponsiveChange } from './war-button-group.js';

const prefixedElements = new Map<string, CustomElementConstructor>();


/**
 * Registers this version of `WarButtonGroup` under a host-supplied prefix or in
 * a scoped registry. Registering the same prefix twice is safe and returns the
 * same tag.
 */
export function createButtonGroupRegistration({
  prefix = 'war',
  registry,
}: { prefix?: string; registry?: CustomElementRegistry } = {}): string {
  if (prefix === 'war') {
    return defineWarElement('button-group', WarButtonGroup, {
      prefix,
      registry,
    });
  }
  let constructor = prefixedElements.get(prefix);
  if (!constructor) {
    constructor = class extends WarButtonGroup {};
    const tag = defineWarElement('button-group', constructor, {
      prefix,
      registry,
    });
    prefixedElements.set(prefix, constructor);
    return tag;
  }
  return defineWarElement('button-group', constructor, { prefix, registry });
}


/** Detail of the `war-select` event. */
export interface WarButtonGroupSelectDetail extends WarButtonGroupAction {
  mode: WarButtonGroup['mode'];
}


/** Detail of the `war-blocked` event. */
export interface WarButtonGroupBlockedDetail extends WarButtonGroupAction {
  reason: string;
}


/** Detail of the `war-toggle` event. */
export interface WarButtonGroupToggleDetail extends WarButtonGroupAction {
  pressed: boolean;
}


/** Detail of the `war-loading-change` event. */
export interface WarButtonGroupLoadingChangeDetail extends WarButtonGroupAction {
  loading: boolean;
}


/** Detail of the `war-repeat` event. */
export interface WarButtonGroupRepeatDetail extends WarButtonGroupAction {
  count: number;
}


/** Detail of the `war-confirm` event. */
export interface WarButtonGroupConfirmDetail extends WarButtonGroupAction {
  state: 'ask' | 'accept' | 'cancel';
}


/** Detail of the `war-undo-expire` event. */
export interface WarButtonGroupUndoExpireDetail extends WarButtonGroupAction {
  reason: 'timeout' | 'replaced' | 'dismissed';
}


/** Every event of `WarButtonGroup` with its typed detail. */
export interface WarButtonGroupEventMap {
  'war-select': CustomEvent<WarButtonGroupSelectDetail>;
  'war-blocked': CustomEvent<WarButtonGroupBlockedDetail>;
  'war-toggle': CustomEvent<WarButtonGroupToggleDetail>;
  'war-loading-change': CustomEvent<WarButtonGroupLoadingChangeDetail>;
  'war-action-settled': CustomEvent<WarButtonGroupActionSettled>;
  'war-repeat': CustomEvent<WarButtonGroupRepeatDetail>;
  'war-confirm': CustomEvent<WarButtonGroupConfirmDetail>;
  'war-undo': CustomEvent<WarButtonGroupAction>;
  'war-undo-expire': CustomEvent<WarButtonGroupUndoExpireDetail>;
  'war-change-request': CustomEvent<WarButtonGroupChange>;
  'war-change': CustomEvent<WarButtonGroupChange>;
  'war-action': CustomEvent<WarButtonGroupAction>;
  'war-limit': CustomEvent<WarButtonGroupLimit>;
  'war-menu-toggle': CustomEvent<WarButtonGroupMenuToggle>;
  'war-overflow-change': CustomEvent<WarButtonGroupOverflowChange>;
  'war-responsive-change': CustomEvent<WarButtonGroupResponsiveChange>;
}


export type WarButtonGroupEventName = keyof WarButtonGroupEventMap;


/** Event names in declaration order for generic listeners and documentation. */
export const buttonGroupEventNames: readonly WarButtonGroupEventName[] =
  Object.freeze([
    'war-select',
    'war-blocked',
    'war-toggle',
    'war-loading-change',
    'war-action-settled',
    'war-repeat',
    'war-confirm',
    'war-undo',
    'war-undo-expire',
    'war-change-request',
    'war-change',
    'war-action',
    'war-limit',
    'war-menu-toggle',
    'war-overflow-change',
    'war-responsive-change',
  ]);


/** Listens to a button-group event with a typed detail and returns the unsubscribe function. */
export function createButtonGroupListeners<K extends WarButtonGroupEventName>(
  element: EventTarget,
  name: K,
  listener: (event: WarButtonGroupEventMap[K]) => void,
): () => void {
  const handler = (event: Event): void =>
    listener(event as WarButtonGroupEventMap[K]);
  element.addEventListener(name, handler);
  return () => element.removeEventListener(name, handler);
}


/** A single button inside a `WarButtonGroupBinding`. */
export interface WarButtonGroupItemBinding {
  label: string;
  value?: string;
  disabled?: boolean;
  pressed?: boolean;
  tooltip?: string;
  badge?: string;
}


/** The data a button group displays, independent of the shape the host keeps. */
export interface WarButtonGroupBinding {
  label?: string;
  mode?: WarButtonGroup['mode'];
  value?: unknown;
  values?: unknown[];
  orientation?: WarButtonGroup['orientation'];
  variant?: WarButtonGroup['variant'];
  tone?: WarButtonGroup['tone'];
  appearance?: WarButtonGroup['appearance'];
  size?: WarButtonGroup['size'];
  disabled?: boolean;
  readOnly?: boolean;
  controlled?: boolean;
  clearable?: boolean;
  items?: readonly WarButtonGroupItemBinding[];
}


/** Converts a host data shape to the button-group model and back. */
export interface WarButtonGroupAdapter<TData> {
  toModel(data: TData): WarButtonGroupBinding;
  /** Folds a model back into the host data; absent model fields keep their previous values. */
  fromModel(model: WarButtonGroupBinding, previous: TData): TData;
}


/** Adapts a nullable list of label strings. `null` leaves fields unchanged and keeps the previous array on the way back. */
export function getButtonGroupLabelsAdapter(): WarButtonGroupAdapter<
  readonly string[] | null
> {
  return {
    toModel: (labels) =>
      labels === null
        ? {}
        : { items: labels.map((label) => ({ label, value: label })) },
    fromModel: (model, previous) =>
      model.items ? model.items.map((item) => item.label) : previous,
  };
}


/** Adapts flat rows into button items while preserving every other property of each row. */
export function getButtonGroupRowsAdapter<TRow extends object>(
  fields: {
    label: keyof TRow;
    value?: keyof TRow;
    disabled?: keyof TRow;
    pressed?: keyof TRow;
    tooltip?: keyof TRow;
    badge?: keyof TRow;
  },
  groupOptions: Omit<WarButtonGroupBinding, 'items'> = {},
): WarButtonGroupAdapter<readonly TRow[]> {
  return {
    toModel(rows) {
      const items: WarButtonGroupItemBinding[] = computeItems<TRow>(rows, fields);
      return { ...groupOptions, items };
    },
    fromModel(model, previous) {
      return previous.map((row, index) => {
        const next: TRow = { ...row };
        const item = model.items?.[index];
        if (item) {
          next[fields.label] = item.label as TRow[keyof TRow];
          if (fields.value !== undefined && item.value !== undefined) {
            next[fields.value] = item.value as TRow[keyof TRow];
          }
          if (fields.disabled !== undefined && item.disabled !== undefined) {
            next[fields.disabled] = item.disabled as TRow[keyof TRow];
          }
          if (fields.pressed !== undefined && item.pressed !== undefined) {
            next[fields.pressed] = item.pressed as TRow[keyof TRow];
          }
          if (fields.tooltip !== undefined && item.tooltip !== undefined) {
            next[fields.tooltip] = item.tooltip as TRow[keyof TRow];
          }
          if (fields.badge !== undefined && item.badge !== undefined) {
            next[fields.badge] = item.badge as TRow[keyof TRow];
          }
        } else if (fields.pressed !== undefined && model.values !== undefined) {
          const key =
            fields.value !== undefined ? row[fields.value] : row[fields.label];
          next[fields.pressed] = model.values.includes(key) as TRow[keyof TRow];
        }
        return next;
      });
    },
  };
}

function computeItems<TRow extends object>(rows: readonly TRow[], fields: { label: keyof TRow; value?: keyof TRow; disabled?: keyof TRow; pressed?: keyof TRow; tooltip?: keyof TRow; badge?: keyof TRow; }): WarButtonGroupItemBinding[] {
  return rows.map((row) => {
    const rawLabel = row[fields.label];
    const item: WarButtonGroupItemBinding = {
      label: typeof rawLabel === 'string' ? rawLabel : String(rawLabel ?? ''),
    };
    if (fields.value !== undefined) {
      const val = row[fields.value];
      if (typeof val === 'string') item.value = val;
    }
    if (fields.disabled !== undefined) {
      const disabled = row[fields.disabled];
      if (typeof disabled === 'boolean') item.disabled = disabled;
    }
    if (fields.pressed !== undefined) {
      const pressed = row[fields.pressed];
      if (typeof pressed === 'boolean') item.pressed = pressed;
    }
    if (fields.tooltip !== undefined) {
      const tooltip = row[fields.tooltip];
      if (typeof tooltip === 'string') item.tooltip = tooltip;
    }
    if (fields.badge !== undefined) {
      const badge = row[fields.badge];
      if (typeof badge === 'string' || typeof badge === 'number') {
        item.badge = String(badge);
      }
    }
    return item;
  });
}

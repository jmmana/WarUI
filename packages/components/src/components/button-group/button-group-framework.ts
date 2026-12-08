import { defineWarElement } from '../../base/registration.js';
import {
  WarButtonGroup,
  type WarButtonGroupAction,
  type WarButtonGroupActionSettled,
  type WarButtonGroupChange,
  type WarButtonGroupLimit,
  type WarButtonGroupMenuToggle,
  type WarButtonGroupOverflowChange,
  type WarButtonGroupResponsiveChange,
} from './war-button-group.js';

const prefixedElements = new Map<string, CustomElementConstructor>();

/**
 * Registers this version of `WarButtonGroup` under a host-supplied prefix or in
 * a scoped registry. Registering the same prefix twice is safe and returns the
 * same tag.
 */
export function registerButtonGroup({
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
export function listenButtonGroup<K extends WarButtonGroupEventName>(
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
export function buttonGroupLabelsAdapter(): WarButtonGroupAdapter<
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
export function buttonGroupRowsAdapter<TRow extends object>(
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
      const items: WarButtonGroupItemBinding[] = rows.map((row) => {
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

/** Adapts nested or legacy data through caller-supplied read and write functions. */
export function buttonGroupDataAdapter<TData>(
  read: (data: TData) => WarButtonGroupBinding | undefined,
  write: (data: TData, model: WarButtonGroupBinding) => TData,
): WarButtonGroupAdapter<TData> {
  return {
    toModel: (data) => read(data) ?? {},
    fromModel: (model, previous) => write(previous, model),
  };
}

/** Applies the defined fields of a model to a button group; absent fields are left alone. */
export function applyButtonGroupBinding(
  element: WarButtonGroup,
  model: WarButtonGroupBinding,
): void {
  if (model.label !== undefined) element.label = model.label;
  if (model.mode !== undefined) element.mode = model.mode;
  if (model.orientation !== undefined) element.orientation = model.orientation;
  if (model.variant !== undefined) element.variant = model.variant;
  if (model.tone !== undefined) element.tone = model.tone;
  if (model.appearance !== undefined) element.appearance = model.appearance;
  if (model.size !== undefined) element.size = model.size;
  if (model.disabled !== undefined) element.disabled = model.disabled;
  if (model.readOnly !== undefined) element.readOnly = model.readOnly;
  if (model.controlled !== undefined) element.controlled = model.controlled;
  if (model.clearable !== undefined) element.clearable = model.clearable;

  if (model.items !== undefined) {
    const doc = element.ownerDocument;
    for (const child of [...element.children]) {
      if (child.localName === 'war-button' && !child.hasAttribute('slot')) {
        child.remove();
      }
    }
    for (const item of model.items) {
      const btn = doc.createElement('war-button');
      btn.textContent = item.label;
      if (item.value !== undefined) btn.setAttribute('value', item.value);
      if (item.disabled !== undefined) {
        btn.toggleAttribute('disabled', item.disabled);
      }
      if (item.pressed !== undefined) {
        btn.setAttribute('pressed', String(item.pressed));
      }
      if (item.tooltip !== undefined) btn.setAttribute('tooltip', item.tooltip);
      if (item.badge !== undefined) btn.setAttribute('badge', item.badge);
      element.append(btn);
    }
  }

  if (model.value !== undefined) element.value = model.value;
  if (model.values !== undefined) element.values = [...model.values];
}

/**
 * Mounts a button group into a target container (portal/micro-frontend host)
 * under an optional prefix or custom element registry, and returns a cleanup
 * handle.
 */
export function mountButtonGroup(
  container: Element,
  model: WarButtonGroupBinding = {},
  options?: { prefix?: string; registry?: CustomElementRegistry },
): { element: WarButtonGroup; destroy: () => void } {
  const tag = registerButtonGroup(options);
  const element = container.ownerDocument.createElement(tag) as WarButtonGroup;
  applyButtonGroupBinding(element, model);
  container.append(element);
  return {
    element,
    destroy: () => element.remove(),
  };
}

const escapes: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (char) => escapes[char] ?? char);

/**
 * Deterministic server markup for a button group. Readable light DOM and
 * declarative attributes match the upgraded client output without depending on
 * server locale.
 */
export function renderButtonGroupHtml({
  label,
  mode,
  value,
  values,
  orientation,
  variant,
  size,
  disabled = false,
  readOnly = false,
  caption,
  items = [],
  lang,
  dir,
  tag = 'war-button-group',
}: {
  label?: string;
  mode?: WarButtonGroup['mode'];
  value?: string;
  values?: readonly string[];
  orientation?: WarButtonGroup['orientation'];
  variant?: WarButtonGroup['variant'];
  size?: WarButtonGroup['size'];
  disabled?: boolean;
  readOnly?: boolean;
  caption?: string;
  items?: readonly WarButtonGroupItemBinding[];
  lang?: string;
  dir?: 'ltr' | 'rtl';
  tag?: string;
}): string {
  const safeTag = tag.replace(/[^a-z0-9-]/gi, '') || 'war-button-group';
  const attributes = [
    label !== undefined ? ` label="${escapeHtml(label)}"` : '',
    mode ? ` mode="${escapeHtml(mode)}"` : '',
    value !== undefined ? ` value="${escapeHtml(value)}"` : '',
    values !== undefined && values.length > 0
      ? ` values="${escapeHtml(values.join(','))}"`
      : '',
    orientation ? ` orientation="${escapeHtml(orientation)}"` : '',
    variant ? ` variant="${escapeHtml(variant)}"` : '',
    size ? ` size="${escapeHtml(size)}"` : '',
    disabled ? ' disabled' : '',
    readOnly ? ' readonly' : '',
    lang ? ` lang="${escapeHtml(lang)}"` : '',
    dir ? ` dir="${dir}"` : '',
  ].join('');

  const children = items
    .map((item) => {
      const itemAttrs = [
        item.value !== undefined ? ` value="${escapeHtml(item.value)}"` : '',
        item.disabled ? ' disabled' : '',
        item.pressed !== undefined
          ? ` pressed="${item.pressed ? 'true' : 'false'}"`
          : '',
        item.tooltip !== undefined
          ? ` tooltip="${escapeHtml(item.tooltip)}"`
          : '',
        item.badge !== undefined ? ` badge="${escapeHtml(item.badge)}"` : '',
      ].join('');
      return `<war-button${itemAttrs}>${escapeHtml(item.label)}</war-button>`;
    })
    .join('');

  const captionHtml =
    caption !== undefined ? `<span slot="caption">${escapeHtml(caption)}</span>` : '';

  return `<${safeTag}${attributes}>${children}${captionHtml}</${safeTag}>`;
}

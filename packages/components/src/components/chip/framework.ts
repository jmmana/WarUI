import { defineWarElement } from '../../base/registration.js';
import type { WarTone } from '../../base/variants.js';
import {
  WarChip,
  type WarChipStatus,
  type WarChipVariant,
} from './war-chip.js';

const prefixedElements = new Map<string, CustomElementConstructor>();

/**
 * Registers this version of `WarChip` under a host-supplied prefix or in a
 * scoped registry. Registering the same prefix twice is safe and returns the
 * same tag.
 */
export function registerChip({
  prefix = 'war',
  registry,
}: { prefix?: string; registry?: CustomElementRegistry } = {}): string {
  if (prefix === 'war') {
    return defineWarElement('chip', WarChip, { prefix, registry });
  }
  let constructor = prefixedElements.get(prefix);
  if (!constructor) {
    constructor = class extends WarChip {};
    const tag = defineWarElement('chip', constructor, { prefix, registry });
    prefixedElements.set(prefix, constructor);
    return tag;
  }
  return defineWarElement('chip', constructor, { prefix, registry });
}

/** Detail of the `war-click` event. */
export interface WarChipClickDetail {
  variant: string;
  value: string;
  data: unknown;
}

/** Detail of the `war-change` event. */
export interface WarChipChangeDetail {
  selected: boolean;
  value: string;
  data: unknown;
}

/** Detail of the `war-remove` event. */
export interface WarChipRemoveDetail {
  value: string;
  label: string;
  data: unknown;
}

/** Detail of the `war-suggest` event. */
export interface WarChipSuggestDetail {
  value: string;
  data: unknown;
}

/** Detail of the `war-pin` event. */
export interface WarChipPinDetail {
  value: string;
  label: string;
  data: unknown;
  pinned: boolean;
}

/** Detail of the `war-menu-toggle` event. */
export interface WarChipMenuToggleDetail {
  open: boolean;
}

/** Detail of the `war-menu-select` event. */
export interface WarChipMenuSelectDetail {
  action: string;
  value: string;
  data: unknown;
}

/** Detail of the `war-interaction` event. */
export interface WarChipInteractionDetail {
  component: string;
  action: string;
  variant: string;
}

/** Detail of the `war-removed` event. */
export interface WarChipRemovedDetail {
  value: string;
  label: string;
}

/** Detail of the `war-undo` event. */
export interface WarChipUndoDetail {
  value: string;
  label: string;
}

/** Detail of the `war-localechange` event. */
export interface WarChipLocalechangeDetail {
  locale: string;
  direction: string;
}

/** Detail of the `war-key` event. */
export interface WarChipKeyDetail {
  key: string;
  action: string;
  variant: string;
}

/** Detail of the `war-announce` event. */
export interface WarChipAnnounceDetail {
  message: string;
}

/** Detail of the `war-chip-color-invalid` event. */
export interface WarChipColorInvalidDetail {
  color: string;
}

/** Detail of the `war-chip-color-contrast` event. */
export interface WarChipColorContrastDetail {
  color: string;
  contrastRatio: number;
  passesAA: boolean;
}

/** Detail of the `war-chip-tooltip-toggle` event. */
export interface WarChipTooltipToggleDetail {
  open: boolean;
  placement: string;
}

/** Every event of `WarChip` with its typed detail. */
export interface WarChipEventMap {
  'war-click': CustomEvent<WarChipClickDetail>;
  'war-change': CustomEvent<WarChipChangeDetail>;
  'war-remove': CustomEvent<WarChipRemoveDetail>;
  'war-suggest': CustomEvent<WarChipSuggestDetail>;
  'war-pin': CustomEvent<WarChipPinDetail>;
  'war-menu-toggle': CustomEvent<WarChipMenuToggleDetail>;
  'war-menu-select': CustomEvent<WarChipMenuSelectDetail>;
  'war-interaction': CustomEvent<WarChipInteractionDetail>;
  'war-removed': CustomEvent<WarChipRemovedDetail>;
  'war-undo': CustomEvent<WarChipUndoDetail>;
  'war-localechange': CustomEvent<WarChipLocalechangeDetail>;
  'war-key': CustomEvent<WarChipKeyDetail>;
  'war-announce': CustomEvent<WarChipAnnounceDetail>;
  'war-chip-color-invalid': CustomEvent<WarChipColorInvalidDetail>;
  'war-chip-color-contrast': CustomEvent<WarChipColorContrastDetail>;
  'war-chip-tooltip-toggle': CustomEvent<WarChipTooltipToggleDetail>;
}

export type WarChipEventName = keyof WarChipEventMap;

/** Event names in declaration order for generic listeners and documentation. */
export const chipEventNames: readonly WarChipEventName[] = Object.freeze([
  'war-click',
  'war-change',
  'war-remove',
  'war-suggest',
  'war-pin',
  'war-menu-toggle',
  'war-menu-select',
  'war-interaction',
  'war-removed',
  'war-undo',
  'war-localechange',
  'war-key',
  'war-announce',
  'war-chip-color-invalid',
  'war-chip-color-contrast',
  'war-chip-tooltip-toggle',
]);

/** Listens to a chip event with a typed detail and returns the unsubscribe function. */
export function listenChip<K extends WarChipEventName>(
  element: EventTarget,
  name: K,
  listener: (event: WarChipEventMap[K]) => void,
): () => void {
  const handler = (event: Event): void =>
    listener(event as WarChipEventMap[K]);
  element.addEventListener(name, handler);
  return () => element.removeEventListener(name, handler);
}

/** The data a chip displays, independent of the shape the host keeps. */
export interface WarChipBinding {
  label?: string;
  value?: string;
  variant?: WarChipVariant;
  tone?: WarTone;
  selected?: boolean;
  count?: number;
  status?: WarChipStatus;
  disabled?: boolean;
  readonly?: boolean;
  removable?: boolean;
  pinnable?: boolean;
  pinned?: boolean;
  data?: unknown;
}

/** Converts a host data shape to the chip model and back. */
export interface WarChipAdapter<TData> {
  toModel(data: TData): WarChipBinding;
  /** Folds a model back into the host data; absent model fields keep their previous values. */
  fromModel(model: WarChipBinding, previous: TData): TData;
}

/** Adapts a nullable label string. `null` leaves fields unchanged and keeps the previous string on the way back. */
export function chipLabelAdapter(): WarChipAdapter<string | null> {
  return {
    toModel: (label) => (label === null ? {} : { label, value: label }),
    fromModel: (model, previous) => model.label ?? model.value ?? previous,
  };
}

/** Adapts a flat row: maps named fields while preserving every other property of the row. */
export function chipRowAdapter<TRow extends object>(fields: {
  label: keyof TRow;
  value?: keyof TRow;
  count?: keyof TRow;
  selected?: keyof TRow;
  disabled?: keyof TRow;
}): WarChipAdapter<TRow> {
  return {
    toModel(row) {
      const model: WarChipBinding = { data: row };
      const label = row[fields.label];
      if (typeof label === 'string') model.label = label;
      if (fields.value !== undefined) {
        const value = row[fields.value];
        if (typeof value === 'string') model.value = value;
      }
      if (fields.count !== undefined) {
        const count = row[fields.count];
        if (typeof count === 'number') model.count = count;
      }
      if (fields.selected !== undefined) {
        const selected = row[fields.selected];
        if (typeof selected === 'boolean') model.selected = selected;
      }
      if (fields.disabled !== undefined) {
        const disabled = row[fields.disabled];
        if (typeof disabled === 'boolean') model.disabled = disabled;
      }
      return model;
    },
    fromModel(model, previous) {
      const next: TRow = { ...previous };
      if (model.label !== undefined) {
        next[fields.label] = model.label as TRow[keyof TRow];
      }
      if (fields.value !== undefined && model.value !== undefined) {
        next[fields.value] = model.value as TRow[keyof TRow];
      }
      if (fields.count !== undefined && model.count !== undefined) {
        next[fields.count] = model.count as TRow[keyof TRow];
      }
      if (fields.selected !== undefined && model.selected !== undefined) {
        next[fields.selected] = model.selected as TRow[keyof TRow];
      }
      if (fields.disabled !== undefined && model.disabled !== undefined) {
        next[fields.disabled] = model.disabled as TRow[keyof TRow];
      }
      return next;
    },
  };
}

/** Adapts nested or legacy data through caller-supplied read and write functions. */
export function chipDataAdapter<TData>(
  read: (data: TData) => WarChipBinding | undefined,
  write: (data: TData, model: WarChipBinding) => TData,
): WarChipAdapter<TData> {
  return {
    toModel: (data) => read(data) ?? {},
    fromModel: (model, previous) => write(previous, model),
  };
}

/** Applies the defined fields of a model to a chip; absent fields are left alone. */
export function applyChipBinding(
  element: WarChip,
  model: WarChipBinding,
): void {
  if (model.label !== undefined) element.label = model.label;
  if (model.value !== undefined) element.value = model.value;
  if (model.variant !== undefined) element.variant = model.variant;
  if (model.tone !== undefined) element.tone = model.tone;
  if (model.selected !== undefined) element.selected = model.selected;
  if (model.count !== undefined) element.count = model.count;
  if (model.status !== undefined) element.status = model.status;
  if (model.disabled !== undefined) element.disabled = model.disabled;
  if (model.readonly !== undefined) element.readonly = model.readonly;
  if (model.removable !== undefined) element.removable = model.removable;
  if (model.pinnable !== undefined) element.pinnable = model.pinnable;
  if (model.pinned !== undefined) element.pinned = model.pinned;
  if (model.data !== undefined) element.data = model.data;
}

/**
 * Mounts a chip into a target container (portal/micro-frontend host) under an
 * optional prefix or custom element registry, and returns a cleanup handle.
 */
export function mountChip(
  container: Element,
  model: WarChipBinding = {},
  options?: { prefix?: string; registry?: CustomElementRegistry },
): { element: WarChip; destroy: () => void } {
  const tag = registerChip(options);
  const element = container.ownerDocument.createElement(tag) as WarChip;
  applyChipBinding(element, model);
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
 * Deterministic server markup for a chip. Readable light DOM and declarative
 * attributes match the upgraded client output without depending on server locale.
 */
export function renderChipHtml({
  label,
  value,
  variant,
  selected = false,
  count,
  lang,
  dir,
  tag = 'war-chip',
}: {
  label: string;
  value?: string;
  variant?: WarChipVariant;
  selected?: boolean;
  count?: number;
  lang?: string;
  dir?: 'ltr' | 'rtl';
  tag?: string;
}): string {
  const safeTag = tag.replace(/[^a-z0-9-]/gi, '') || 'war-chip';
  const attributes = [
    ` label="${escapeHtml(label)}"`,
    value !== undefined ? ` value="${escapeHtml(value)}"` : '',
    variant ? ` variant="${escapeHtml(variant)}"` : '',
    selected ? ' selected' : '',
    count !== undefined ? ` count="${String(count)}"` : '',
    lang ? ` lang="${escapeHtml(lang)}"` : '',
    dir ? ` dir="${dir}"` : '',
  ].join('');
  return `<${safeTag}${attributes}><span slot="label">${escapeHtml(label)}</span></${safeTag}>`;
}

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
export type {
  WarChipClickDetail,
  WarChipChangeDetail,
  WarChipRemoveDetail,
  WarChipSuggestDetail,
  WarChipPinDetail,
  WarChipMenuToggleDetail,
  WarChipMenuSelectDetail,
  WarChipInteractionDetail,
  WarChipRemovedDetail,
  WarChipUndoDetail,
  WarChipLocalechangeDetail,
  WarChipKeyDetail,
  WarChipAnnounceDetail,
  WarChipColorInvalidDetail,
  WarChipColorContrastDetail,
  WarChipTooltipToggleDetail,
  WarChipEventMap,
  WarChipEventName,
} from './chip-event-types.js';
import type { WarChipEventMap, WarChipEventName } from './chip-event-types.js';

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
export function createChipListener<K extends WarChipEventName>(
  element: EventTarget,
  name: K,
  listener: (event: WarChipEventMap[K]) => void,
): () => void {
  const handler = (event: Event): void => listener(event as WarChipEventMap[K]);
  element.addEventListener(name, handler);
  return () => element.removeEventListener(name, handler);
}
export { createChipListener as listenChip };

import {
  applyChipRowModel,
  parseChipRowModel,
  type WarChipRowFields,
} from './chip-row-model.js';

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
export function createChipRowAdapter<TRow extends object>(
  fields: WarChipRowFields<TRow>,
): WarChipAdapter<TRow> {
  return {
    toModel: (row) => parseChipRowModel(row, fields),
    fromModel: (model, previous) => applyChipRowModel(model, previous, fields),
  };
}
export { createChipRowAdapter as chipRowAdapter };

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

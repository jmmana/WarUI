import { defineWarElement } from '../../base/registration.js';
import {
  WarBadge,
  type WarBadgeChangeDetail,
  type WarBadgeClickDetail,
  type WarBadgeDismissDetail,
  type WarBadgeInteractionDetail,
  type WarBadgeStatus,
  type WarBadgeVariant,
} from './war-badge.js';

const prefixedElements = new Map<string, CustomElementConstructor>();

/**
 * Registers this version under a host-supplied prefix or in a scoped registry.
 * Registering the same prefix twice is safe and returns the same tag.
 */
export function registerBadge({
  prefix = 'war',
  registry,
}: { prefix?: string; registry?: CustomElementRegistry } = {}): string {
  if (prefix === 'war') return defineWarElement('badge', WarBadge, { prefix, registry });
  let constructor = prefixedElements.get(prefix);
  if (!constructor) {
    constructor = class extends WarBadge {};
    const tag = defineWarElement('badge', constructor, { prefix, registry });
    prefixedElements.set(prefix, constructor);
    return tag;
  }
  return defineWarElement('badge', constructor, { prefix, registry });
}

/** Detail of the `war-key-action` event. */
export interface WarBadgeKeyActionDetail {
  key: string;
  action: string;
}

/** Every event of the badge with its typed detail. */
export interface WarBadgeEventMap {
  'war-click': CustomEvent<WarBadgeClickDetail>;
  'war-change': CustomEvent<WarBadgeChangeDetail>;
  'war-dismiss': CustomEvent<WarBadgeDismissDetail>;
  'war-interaction': CustomEvent<WarBadgeInteractionDetail>;
  'war-error': CustomEvent<{ error: unknown }>;
  'war-announce': CustomEvent<{ message: string }>;
  'war-key-action': CustomEvent<WarBadgeKeyActionDetail>;
}

export type WarBadgeEventName = keyof WarBadgeEventMap;

/** Listens to a badge event with a typed detail and returns the function that stops listening. */
export function listenBadge<K extends WarBadgeEventName>(
  element: EventTarget,
  name: K,
  listener: (event: WarBadgeEventMap[K]) => void,
): () => void {
  const handler = (event: Event): void => listener(event as WarBadgeEventMap[K]);
  element.addEventListener(name, handler);
  return () => element.removeEventListener(name, handler);
}

/** The data a badge shows, independent of the shape the host keeps. */
export interface WarBadgeBinding {
  value?: number;
  text?: string;
  status?: WarBadgeStatus;
  variant?: WarBadgeVariant;
  label?: string;
}

/** Converts a host data shape to the badge model and back. */
export interface WarBadgeAdapter<TData> {
  toModel(data: TData): WarBadgeBinding;
  /** Folds a model back into the host data; fields the model lacks keep their previous value. */
  fromModel(model: WarBadgeBinding, previous: TData): TData;
}

/** Adapts a nullable count. `null` shows nothing new and keeps the previous count on the way back. */
export function badgeCountAdapter(): WarBadgeAdapter<number | null> {
  return {
    toModel: (count) => (count === null ? {} : { value: count }),
    fromModel: ({ value }, previous) => value ?? previous,
  };
}

/** Adapts a flat row: `value` and optionally `label` name the row fields. Other fields are preserved. */
export function badgeRowAdapter<TRow extends object>(fields: {
  value: keyof TRow;
  label?: keyof TRow;
}): WarBadgeAdapter<TRow> {
  return {
    toModel(row) {
      const raw = row[fields.value];
      const label = fields.label === undefined ? undefined : row[fields.label];
      const model: WarBadgeBinding = {};
      if (typeof raw === 'number') model.value = raw;
      if (typeof label === 'string') model.label = label;
      return model;
    },
    fromModel(model, previous) {
      const next: TRow = { ...previous };
      if (model.value !== undefined) next[fields.value] = model.value as TRow[keyof TRow];
      if (fields.label !== undefined && model.label !== undefined)
        next[fields.label] = model.label as TRow[keyof TRow];
      return next;
    },
  };
}

/** Adapts nested or legacy data while preserving the host's other fields. */
export function badgeDataAdapter<TData>(
  read: (data: TData) => WarBadgeBinding | undefined,
  write: (data: TData, model: WarBadgeBinding) => TData,
): WarBadgeAdapter<TData> {
  return {
    toModel: (data) => read(data) ?? {},
    fromModel: (model, previous) => write(previous, model),
  };
}

/** Applies the defined fields of a model to a badge; absent fields are left alone. */
export function applyBadgeBinding(element: WarBadge, model: WarBadgeBinding): void {
  if (model.value !== undefined) element.value = model.value;
  if (model.text !== undefined) element.text = model.text;
  if (model.status !== undefined) element.status = model.status;
  if (model.variant !== undefined) element.variant = model.variant;
  if (model.label !== undefined) element.label = model.label;
}

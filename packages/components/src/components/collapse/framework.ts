import { defineWarElement } from '../../base/registration.js';
import { WarCollapse, type WarCollapseToggleDetail } from './war-collapse.js';

/** Every event of WarCollapse with its detail type, for typed listeners in any framework. */
export interface WarCollapseEventMap {
  'war-before-toggle': CustomEvent<WarCollapseToggleDetail>;
  'war-toggle-request': CustomEvent<WarCollapseToggleDetail>;
  'war-toggle': CustomEvent<WarCollapseToggleDetail>;
  'war-key': CustomEvent<{ key: string; action: string }>;
  'war-change-summary': CustomEvent<{ summary: string }>;
  'war-navigate': CustomEvent<{ key: string; move: 'previous' | 'next' }>;
  'war-locale-change': CustomEvent<{
    locale: string;
    previous: string;
    direction: 'ltr' | 'rtl';
  }>;
  'war-collapse-change': CustomEvent<WarCollapseToggleDetail & { id: string }>;
  'war-collapse-interaction': CustomEvent<
    Pick<WarCollapseToggleDetail, 'open' | 'source'>
  >;
  'war-collapse-error': CustomEvent<{
    error: unknown;
    attempt: number;
    message: string;
  }>;
  'war-resize': CustomEvent<{
    width: number;
    height: number;
    compact: boolean;
  }>;
  'war-feature-state': CustomEvent<{
    feature: string;
    state: 'idle' | 'loading' | 'ready' | 'failed';
  }>;
}

export type WarCollapseEventName = keyof WarCollapseEventMap;

/** Event names in declaration order, for generic listeners and documentation. */
export const collapseEventNames: readonly WarCollapseEventName[] =
  Object.freeze([
    'war-before-toggle',
    'war-toggle-request',
    'war-toggle',
    'war-key',
    'war-change-summary',
    'war-navigate',
    'war-locale-change',
    'war-collapse-change',
    'war-collapse-interaction',
    'war-collapse-error',
    'war-resize',
    'war-feature-state',
  ]);

const prefixedElements = new Map<string, CustomElementConstructor>();

/** Registers this version under a host-supplied prefix or in a scoped registry. Returns the tag. */
export function registerCollapse({
  prefix = 'war',
  registry,
}: { prefix?: string; registry?: CustomElementRegistry } = {}): string {
  if (prefix === 'war')
    return defineWarElement('collapse', WarCollapse, { prefix, registry });
  let constructor = prefixedElements.get(prefix);
  if (!constructor) {
    constructor = class extends WarCollapse {};
    const tag = defineWarElement('collapse', constructor, { prefix, registry });
    prefixedElements.set(prefix, constructor);
    return tag;
  }
  return defineWarElement('collapse', constructor, { prefix, registry });
}

/** The display model every adapter maps to. Absent fields mean "leave unchanged". */
export interface WarCollapseBinding {
  open?: boolean;
  label?: string;
  disabled?: boolean;
}

export interface WarCollapseAdapter<TData> {
  toModel(data: TData): WarCollapseBinding;
  fromModel(model: WarCollapseBinding, previous: TData): TData;
}

function flag(value: unknown): boolean | undefined {
  if (typeof value === 'boolean') return value;
  if (value === 1 || value === 'true' || value === '1') return true;
  if (value === 0 || value === 'false' || value === '0') return false;
  return undefined;
}

/** Adapts a nullable boolean. A model without `open` keeps the previous value. */
export function collapseBooleanAdapter(): WarCollapseAdapter<boolean | null> {
  return {
    toModel: (open) => (flag(open) === undefined ? {} : { open: flag(open) }),
    fromModel: ({ open }, previous) => open ?? previous,
  };
}

/** Adapts a flat row. Maps named fields, accepts "true", 1 and 0 for flags, and keeps other fields. */
export function collapseRecordAdapter<TData extends object>(fields: {
  open?: keyof TData;
  label?: keyof TData;
  disabled?: keyof TData;
}): WarCollapseAdapter<TData> {
  return {
    toModel(data) {
      const model: WarCollapseBinding = {};
      const open = fields.open ? flag(data[fields.open]) : undefined;
      const disabled = fields.disabled
        ? flag(data[fields.disabled])
        : undefined;
      const label = fields.label ? data[fields.label] : undefined;
      if (open !== undefined) model.open = open;
      if (disabled !== undefined) model.disabled = disabled;
      if (typeof label === 'string') model.label = label;
      return model;
    },
    fromModel(model, previous) {
      const next = { ...previous } as Record<PropertyKey, unknown>;
      if (fields.open && model.open !== undefined)
        next[fields.open] = model.open;
      if (fields.disabled && model.disabled !== undefined)
        next[fields.disabled] = model.disabled;
      if (fields.label && model.label !== undefined)
        next[fields.label] = model.label;
      return next as TData;
    },
  };
}

/** Adapts nested or legacy data through caller-supplied immutable read and write functions. */
export function collapseDataAdapter<TData>(
  read: (data: TData) => WarCollapseBinding | undefined,
  write: (data: TData, model: WarCollapseBinding) => TData,
): WarCollapseAdapter<TData> {
  return {
    toModel: (data) => read(data) ?? {},
    fromModel: (model, previous) => write(previous, model),
  };
}

/** Apply a model to an element. Only present fields change. */
export function applyCollapseBinding(
  element: WarCollapse,
  model: WarCollapseBinding,
): void {
  if (model.open !== undefined) element.open = model.open;
  if (model.label !== undefined) element.label = model.label;
  if (model.disabled !== undefined) element.disabled = model.disabled;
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
 * Server markup for a collapse. The label and content are real light DOM, so the
 * page reads correctly before scripts run, and the upgraded element shows the same text.
 * Output depends only on the input, never on the locale of the server.
 */
export function renderCollapseHtml({
  label,
  content,
  open = false,
  lang,
  dir,
  tag = 'war-collapse',
}: {
  label: string;
  content: string;
  open?: boolean;
  lang?: string;
  dir?: 'ltr' | 'rtl';
  tag?: string;
}): string {
  const attributes = [
    open ? ' open' : '',
    lang ? ` lang="${escapeHtml(lang)}"` : '',
    dir ? ` dir="${dir}"` : '',
  ].join('');
  return `<${tag}${attributes}><strong slot="label">${escapeHtml(label)}</strong><p>${escapeHtml(content)}</p></${tag}>`;
}

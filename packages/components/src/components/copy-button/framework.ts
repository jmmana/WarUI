import { devWarn } from '../../base/dev-warn.js';
import type { WarAppearance, WarShape, WarTone } from '../../base/variants.js';
import type { WarCopyLocaleChangeDetail } from './copy-i18n.js';
import {
  WarCopyButton,
  type WarCopyAnimation,
  type WarCopyBeforeEventDetail,
  type WarCopyClearDetail,
  type WarCopyDetail,
  type WarCopyEmptyDetail,
  type WarCopyErrorDetail,
  type WarCopyFallback,
  type WarCopyFormat,
  type WarCopyInteractionDetail,
  type WarCopyItem,
  type WarCopyMask,
  type WarCopySize,
  type WarCopyStateDetail,
  type WarCopySuccessDetail,
  type WarCopyToastPosition,
  type WarCopyTooltipPlacement,
  type WarCopyVariant,
} from './war-copy-button.js';

const VALID_CUSTOM_ELEMENT_TAG = /^[a-z][a-z0-9._-]*-[a-z0-9._-]*$/;
const scopedConstructors = new WeakMap<
  CustomElementRegistry,
  Map<string, CustomElementConstructor>
>();
const fallbackConstructors = new Map<string, CustomElementConstructor>();

function constructorMapFor(
  registry: CustomElementRegistry | undefined,
): Map<string, CustomElementConstructor> {
  if (!registry) return fallbackConstructors;
  let map = scopedConstructors.get(registry);
  if (!map) {
    map = new Map();
    scopedConstructors.set(registry, map);
  }
  return map;
}

export interface DefineWarCopyButtonOptions {
  registry?: CustomElementRegistry;
  elementClass?: CustomElementConstructor;
}

/**
 * Registers `WarCopyButton` under a custom tag name (`defineWarCopyButton('checkout-copy-button')`).
 * - Idempotent when called repeatedly with the same tag and constructor.
 * - Emits a clear diagnostic warning instead of crashing when another constructor owns the tag.
 * - Rejects invalid tag names lacking a hyphen.
 */
export function defineWarCopyButton(
  tagName = 'war-copy-button',
  options: DefineWarCopyButtonOptions = {},
): string {
  const normalized = tagName.trim().toLowerCase();
  if (!VALID_CUSTOM_ELEMENT_TAG.test(normalized)) {
    const message = `Invalid custom element tag name "${tagName}": custom element names must start with a lowercase ASCII letter and contain a hyphen.`;
    devWarn(`war-copy-button:tag:${normalized}`, message);
    throw new RangeError(message);
  }

  const registry = options.registry ?? globalThis.customElements;
  const map = constructorMapFor(registry);
  let targetConstructor = options.elementClass;

  if (!targetConstructor) {
    if (normalized === 'war-copy-button') {
      targetConstructor = WarCopyButton;
    } else {
      targetConstructor = map.get(normalized);
      if (!targetConstructor) {
        targetConstructor = class extends WarCopyButton {};
        map.set(normalized, targetConstructor);
      }
    }
  }

  if (!registry) return normalized;

  const existing = registry.get(normalized);
  if (existing) {
    if (existing === targetConstructor) return normalized;
    const warning = `Custom element tag <${normalized}> is already registered by a different constructor; keeping existing registration.`;
    devWarn(`war-copy-button:conflict:${normalized}`, warning);
    if (typeof console !== 'undefined' && typeof console.warn === 'function') {
      console.warn(warning);
    }
    return normalized;
  }

  registry.define(normalized, targetConstructor);
  return normalized;
}

/** Registers `WarCopyButton` under a prefix (`${prefix}-copy-button`) or scoped registry. */
export function registerCopyButton({
  prefix = 'war',
  registry,
}: { prefix?: string; registry?: CustomElementRegistry } = {}): string {
  return defineWarCopyButton(`${prefix}-copy-button`, { registry });
}

/** Every event emitted by `WarCopyButton` with its typed `CustomEvent` detail. */
export interface WarCopyButtonEventMap {
  'war-copy-before': CustomEvent<WarCopyBeforeEventDetail>;
  'war-copy': CustomEvent<WarCopyDetail>;
  'war-copy-success': CustomEvent<WarCopySuccessDetail>;
  'war-copy-error': CustomEvent<WarCopyErrorDetail>;
  'war-copy-state-change': CustomEvent<WarCopyStateDetail>;
  'war-copy-empty-change': CustomEvent<WarCopyEmptyDetail>;
  'war-copy-clear': CustomEvent<WarCopyClearDetail>;
  'war-copy-interaction': CustomEvent<WarCopyInteractionDetail>;
  'war-copy-button-locale-change': CustomEvent<WarCopyLocaleChangeDetail>;
}

export type WarCopyButtonEventName = keyof WarCopyButtonEventMap;

/** Event names in declaration order for listeners, wrappers, and documentation. */
export const copyButtonEventNames: readonly WarCopyButtonEventName[] =
  Object.freeze([
    'war-copy-before',
    'war-copy',
    'war-copy-success',
    'war-copy-error',
    'war-copy-state-change',
    'war-copy-empty-change',
    'war-copy-clear',
    'war-copy-interaction',
    'war-copy-button-locale-change',
  ]);

/** Subscribes to a typed copy-button event and returns the unsubscribe callback. */
export function listenCopyButton<K extends WarCopyButtonEventName>(
  element: EventTarget,
  name: K,
  listener: (event: WarCopyButtonEventMap[K]) => void,
): () => void {
  const handler = (event: Event): void =>
    listener(event as WarCopyButtonEventMap[K]);
  element.addEventListener(name, handler);
  return () => element.removeEventListener(name, handler);
}

/** Declarative property bag applied to a `WarCopyButton` instance (forms & state stores). */
export interface WarCopyButtonBinding {
  value?: string;
  format?: WarCopyFormat;
  label?: string;
  iconOnly?: boolean;
  size?: WarCopySize;
  variant?: WarCopyVariant;
  tone?: WarTone;
  appearance?: WarAppearance;
  shape?: WarShape;
  disabled?: boolean;
  softDisabled?: boolean;
  loading?: boolean;
  sensitive?: boolean;
  mask?: WarCopyMask;
  fallback?: WarCopyFallback;
  tooltipPlacement?: WarCopyTooltipPlacement;
  toast?: WarCopyToastPosition;
  animation?: WarCopyAnimation;
  successDuration?: number;
  successMessage?: string;
  locale?: string;
  items?: readonly WarCopyItem[];
  language?: string;
  invalid?: boolean;
}

/** Applies defined binding fields onto a `WarCopyButton` element without clobbering unset props. */
export function applyCopyButtonBinding(
  element: WarCopyButton,
  model: WarCopyButtonBinding,
): void {
  if (model.value !== undefined) element.value = model.value;
  if (model.format !== undefined) element.format = model.format;
  if (model.label !== undefined) element.label = model.label;
  if (model.iconOnly !== undefined) element.iconOnly = model.iconOnly;
  if (model.size !== undefined) element.size = model.size;
  if (model.variant !== undefined) element.variant = model.variant;
  if (model.tone !== undefined) element.tone = model.tone;
  if (model.appearance !== undefined) element.appearance = model.appearance;
  if (model.shape !== undefined) element.shape = model.shape;
  if (model.disabled !== undefined) element.disabled = model.disabled;
  if (model.softDisabled !== undefined)
    element.softDisabled = model.softDisabled;
  if (model.loading !== undefined) element.loading = model.loading;
  if (model.sensitive !== undefined) element.sensitive = model.sensitive;
  if (model.mask !== undefined) element.mask = model.mask;
  if (model.fallback !== undefined) element.fallback = model.fallback;
  if (model.tooltipPlacement !== undefined)
    element.tooltipPlacement = model.tooltipPlacement;
  if (model.toast !== undefined) element.toast = model.toast;
  if (model.animation !== undefined) element.animation = model.animation;
  if (model.successDuration !== undefined)
    element.successDuration = model.successDuration;
  if (model.successMessage !== undefined)
    element.successMessage = model.successMessage;
  if (model.locale !== undefined) element.locale = model.locale;
  if (model.items !== undefined) element.items = model.items;
  if (model.language !== undefined) element.language = model.language;
  if (model.invalid !== undefined) element.invalid = model.invalid;
}

/** Form / external store binding handle for `<war-copy-button>`. */
export interface WarCopyFormBinding {
  readonly dirty: boolean;
  readonly copyCount: number;
  readonly lastCopied: string | undefined;
  sync(patch: WarCopyButtonBinding): void;
  reset(initial?: WarCopyButtonBinding): void;
  destroy(): void;
}

/**
 * Connects a `<war-copy-button>` to a form library or state store:
 * tracks dirty state after copies, applies external updates cleanly, and supports resets.
 */
export function bindCopyButton(
  element: WarCopyButton,
  initial: WarCopyButtonBinding = {},
  onChange?: (state: {
    dirty: boolean;
    copyCount: number;
    lastCopied: string | undefined;
  }) => void,
): WarCopyFormBinding {
  let baseline: WarCopyButtonBinding = { ...initial };
  let dirty = false;
  let copyCount = 0;
  let lastCopied: string | undefined;

  applyCopyButtonBinding(element, baseline);

  const notify = (): void => {
    onChange?.({ dirty, copyCount, lastCopied });
  };

  const stopSuccess = listenCopyButton(element, 'war-copy-success', (ev) => {
    dirty = true;
    copyCount += 1;
    lastCopied = ev.detail.text;
    notify();
  });

  return {
    get dirty() {
      return dirty;
    },
    get copyCount() {
      return copyCount;
    },
    get lastCopied() {
      return lastCopied;
    },
    sync(patch: WarCopyButtonBinding) {
      applyCopyButtonBinding(element, patch);
    },
    reset(nextInitial?: WarCopyButtonBinding) {
      if (nextInitial) baseline = { ...nextInitial };
      dirty = false;
      copyCount = 0;
      lastCopied = undefined;
      applyCopyButtonBinding(element, baseline);
      element.reset({ count: true });
      notify();
    },
    destroy() {
      stopSuccess();
    },
  };
}

/** Mounts a scoped `<war-copy-button>` inside `container` and returns its cleanup handle. */
export function mountCopyButton(
  container: Element,
  model: WarCopyButtonBinding = {},
  options?: {
    prefix?: string;
    tagName?: string;
    registry?: CustomElementRegistry;
    labelText?: string;
  },
): { element: WarCopyButton; tagName: string; destroy: () => void } {
  const tagName = options?.tagName
    ? defineWarCopyButton(options.tagName, { registry: options.registry })
    : registerCopyButton({
        prefix: options?.prefix,
        registry: options?.registry,
      });
  const element = container.ownerDocument.createElement(
    tagName,
  ) as WarCopyButton;
  if (options?.labelText !== undefined) {
    element.textContent = options.labelText;
  }
  applyCopyButtonBinding(element, model);
  container.append(element);
  return {
    element,
    tagName,
    destroy: () => element.remove(),
  };
}

/** Bidirectional data adapter connecting arbitrary legacy/API shapes to `WarCopyButtonBinding`. */
export interface WarCopyDataAdapter<T> {
  readonly name: string;
  toModel(input: T): WarCopyButtonBinding;
  fromModel(model: WarCopyButtonBinding): T;
}

/** Creates a reusable custom bidirectional data adapter. */
export function createCopyAdapter<T>(
  adapter: WarCopyDataAdapter<T>,
): WarCopyDataAdapter<T> {
  return Object.freeze({ ...adapter });
}

export interface FlatRowRecord {
  id?: string;
  text?: string | null;
  title?: string | null;
  mime?: string | null;
  secret?: boolean;
}

/** Adapts flat table/CSV-like row objects `{ id, text, title, mime, secret }`. */
export const flatRowCopyAdapter: WarCopyDataAdapter<FlatRowRecord> =
  createCopyAdapter<FlatRowRecord>({
    name: 'flat-row',
    toModel(row) {
      const value = row?.text == null ? '' : String(row.text);
      const format: WarCopyFormat =
        row?.mime === 'text/html'
          ? 'html'
          : row?.mime === 'text/csv'
            ? 'csv'
            : row?.mime === 'text/tab-separated-values'
              ? 'tsv'
              : 'text';
      return {
        value,
        label: row?.title ?? undefined,
        format,
        sensitive: Boolean(row?.secret),
      };
    },
    fromModel(model) {
      const mime =
        model.format === 'html'
          ? 'text/html'
          : model.format === 'csv'
            ? 'text/csv'
            : model.format === 'tsv'
              ? 'text/tab-separated-values'
              : 'text/plain';
      return {
        text: model.value ?? '',
        title: model.label ?? null,
        mime,
        secret: Boolean(model.sensitive),
      };
    },
  });

export interface NestedObjectRecord {
  meta?: { label?: string; language?: string; sensitive?: boolean };
  payload?: { content?: string | null; format?: WarCopyFormat };
}

/** Adapts nested domain objects `{ meta: { label, language }, payload: { content, format } }`. */
export const nestedObjectCopyAdapter: WarCopyDataAdapter<NestedObjectRecord> =
  createCopyAdapter<NestedObjectRecord>({
    name: 'nested-object',
    toModel(record) {
      return {
        value: record?.payload?.content ?? '',
        format: record?.payload?.format ?? 'text',
        label: record?.meta?.label,
        language: record?.meta?.language,
        sensitive: Boolean(record?.meta?.sensitive),
      };
    },
    fromModel(model) {
      return {
        meta: {
          label: model.label,
          language: model.language,
          sensitive: Boolean(model.sensitive),
        },
        payload: {
          content: model.value ?? '',
          format: model.format ?? 'text',
        },
      };
    },
  });

export interface ApiResponseRecord {
  data?: {
    attributes?: {
      snippet?: string | null;
      heading?: string | null;
      syntax?: string | null;
      isSensitive?: boolean;
    };
  };
}

/** Adapts JSON:API-style responses `{ data: { attributes: { snippet, heading, syntax } } }`. */
export const apiResponseCopyAdapter: WarCopyDataAdapter<ApiResponseRecord> =
  createCopyAdapter<ApiResponseRecord>({
    name: 'api-response',
    toModel(response) {
      const attrs = response?.data?.attributes;
      return {
        value: attrs?.snippet ?? '',
        label: attrs?.heading ?? undefined,
        language: attrs?.syntax ?? undefined,
        sensitive: Boolean(attrs?.isSensitive),
      };
    },
    fromModel(model) {
      return {
        data: {
          attributes: {
            snippet: model.value ?? '',
            heading: model.label ?? null,
            syntax: model.language ?? null,
            isSensitive: Boolean(model.sensitive),
          },
        },
      };
    },
  });

const htmlEscapes: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (char) => htmlEscapes[char] ?? char);

export interface RenderCopyButtonOptions {
  tag?: string;
  value?: string;
  label?: string;
  content?: string;
  size?: WarCopySize;
  variant?: WarCopyVariant;
  tone?: WarTone;
  appearance?: WarAppearance;
  shape?: WarShape;
  iconOnly?: boolean;
  disabled?: boolean;
  locale?: string;
  dir?: 'ltr' | 'rtl' | 'auto';
}

const SSR_COPY_LABELS: Readonly<Record<string, string>> = {
  en: 'Copy',
  es: 'Copiar',
  fr: 'Copier',
  de: 'Kopieren',
  ar: 'نسخ',
};

const SSR_STYLES = `
:host {
  display: inline-flex;
  align-items: center;
  vertical-align: middle;
  box-sizing: border-box;
}
.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--war-space-xs, 0.25rem);
  font: inherit;
  color: var(--war-copy-button-text, currentColor);
  background: var(--war-copy-button-fill, transparent);
  border: var(--war-border-width, 1px) solid var(--war-copy-button-stroke, currentColor);
  border-radius: var(--war-radius-md, 0.375rem);
  padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
  cursor: pointer;
}
.button:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}
`.trim();

/**
 * Deterministic Server-Side Rendering markup with Declarative Shadow DOM
 * (`<template shadowrootmode="open">`). Safe to run in Node.js, Deno, and Edge workers
 * with zero runtime DOM references.
 */
export function renderCopyButtonToString(
  options: RenderCopyButtonOptions = {},
): string {
  const safeTag =
    (options.tag ?? 'war-copy-button').replace(/[^a-z0-9-]/gi, '') ||
    'war-copy-button';
  const size = options.size ?? 'md';
  const locale = options.locale?.trim() || 'en';
  const lang = locale.split('-')[0]?.toLowerCase() ?? 'en';
  const defaultLabel = SSR_COPY_LABELS[lang] ?? 'Copy';
  const visibleContent = options.content ?? options.label ?? defaultLabel;
  const accessibleName = options.label?.trim() || visibleContent;
  const dir =
    options.dir ?? (lang === 'ar' || lang === 'he' ? 'rtl' : 'ltr');

  const hostAttrs = [
    options.value !== undefined ? ` value="${escapeHtml(options.value)}"` : '',
    ` size="${escapeHtml(size)}"`,
    options.variant ? ` variant="${escapeHtml(options.variant)}"` : '',
    options.tone ? ` tone="${escapeHtml(options.tone)}"` : '',
    options.appearance ? ` appearance="${escapeHtml(options.appearance)}"` : '',
    options.shape ? ` shape="${escapeHtml(options.shape)}"` : '',
    options.iconOnly ? ' icon-only' : '',
    options.disabled ? ' disabled' : '',
    options.label ? ` label="${escapeHtml(options.label)}"` : '',
    options.locale ? ` locale="${escapeHtml(locale)}"` : '',
    ` dir="${escapeHtml(dir)}"`,
  ].join('');

  const buttonAttrs = [
    'type="button"',
    'part="button"',
    'class="button"',
    `aria-label="${escapeHtml(accessibleName)}"`,
    options.disabled ? 'disabled' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return `<${safeTag}${hostAttrs}><template shadowrootmode="open"><style>${SSR_STYLES}</style><button ${buttonAttrs}><slot>${escapeHtml(visibleContent)}</slot></button></template>${options.content ? escapeHtml(options.content) : ''}</${safeTag}>`;
}

/** Alias of `renderCopyButtonToString` matching `render*Html()` conventions. */
export const renderCopyButtonHtml = renderCopyButtonToString;

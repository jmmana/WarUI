import { devWarn } from '../../base/dev-warn.js';
import type { WarSpinnerTaskSummary } from './spinner-control.js';
import { resolveStrings, type WarSpinnerI18n } from './spinner-i18n.js';
import type {
  WarSpinnerDiagnosticsEventDetail,
  WarSpinnerMode,
  WarSpinnerStallDetail,
} from './spinner-reliability.js';
import {
  WarSpinner,
  type WarSpinnerCancelDetail,
  type WarSpinnerColor,
  type WarSpinnerEscalateDetail,
  type WarSpinnerLabelPosition,
  type WarSpinnerLifecycleDetail,
  type WarSpinnerMessageChangeDetail,
  type WarSpinnerRetryDetail,
  type WarSpinnerSettled,
  type WarSpinnerStageChangeDetail,
  type WarSpinnerType,
  type WarSpinnerVariant,
} from './war-spinner.js';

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

export interface DefineWarSpinnerOptions {
  registry?: CustomElementRegistry;
  elementClass?: CustomElementConstructor;
}

/**
 * Registers `WarSpinner` under a custom tag name (`defineWarSpinner('checkout-spinner')`).
 * - Idempotent when called repeatedly with the same tag and constructor.
 * - Emits a clear diagnostic warning instead of crashing when another constructor owns the tag.
 * - Rejects invalid tag names lacking a hyphen.
 */
export function defineWarSpinner(
  tagName = 'war-spinner',
  options: DefineWarSpinnerOptions = {},
): string {
  const normalized = tagName.trim().toLowerCase();
  if (!VALID_CUSTOM_ELEMENT_TAG.test(normalized)) {
    const message = `Invalid custom element tag name "${tagName}": custom element names must start with a lowercase ASCII letter and contain a hyphen.`;
    devWarn(`war-spinner:tag:${normalized}`, message);
    throw new RangeError(message);
  }

  const registry = options.registry ?? globalThis.customElements;
  const map = constructorMapFor(registry);
  let targetConstructor = options.elementClass;

  if (!targetConstructor) {
    if (normalized === 'war-spinner') {
      targetConstructor = WarSpinner;
    } else {
      targetConstructor = map.get(normalized);
      if (!targetConstructor) {
        targetConstructor = class extends WarSpinner {};
        map.set(normalized, targetConstructor);
      }
    }
  }

  if (!registry) return normalized;

  const existing = registry.get(normalized);
  if (existing) {
    if (existing === targetConstructor) return normalized;
    const warning = `Custom element tag <${normalized}> is already registered by a different constructor; keeping existing registration.`;
    devWarn(`war-spinner:conflict:${normalized}`, warning);
    if (typeof console !== 'undefined' && typeof console.warn === 'function') {
      console.warn(warning);
    }
    return normalized;
  }

  registry.define(normalized, targetConstructor);
  return normalized;
}

/** Registers `WarSpinner` under a prefix (`${prefix}-spinner`) or scoped registry. */
export function registerSpinner({
  prefix = 'war',
  registry,
}: { prefix?: string; registry?: CustomElementRegistry } = {}): string {
  return defineWarSpinner(`${prefix}-spinner`, { registry });
}

/** Detail of `war-countchange`. */
export interface WarSpinnerCountChangeDetail {
  count: number;
}

/** Detail of `war-modechange`. */
export interface WarSpinnerModeChangeDetail {
  determinate: boolean;
}

/** Detail of `war-settle`. */
export interface WarSpinnerSettleDetail {
  result: WarSpinnerSettled;
  pending: number;
}

/** Detail of `war-restore`. */
export interface WarSpinnerRestoreDetail {
  active: boolean;
  elapsed: number;
}

/** Every event emitted by `WarSpinner` with its typed `CustomEvent` detail. */
export interface WarSpinnerEventMap {
  'war-cancel': CustomEvent<WarSpinnerCancelDetail>;
  'war-countchange': CustomEvent<WarSpinnerCountChangeDetail>;
  'war-show': CustomEvent<WarSpinnerLifecycleDetail>;
  'war-hide': CustomEvent<WarSpinnerLifecycleDetail>;
  'war-timeout': CustomEvent<WarSpinnerLifecycleDetail>;
  'war-modechange': CustomEvent<WarSpinnerModeChangeDetail>;
  'war-settle': CustomEvent<WarSpinnerSettleDetail>;
  'war-escalate': CustomEvent<WarSpinnerEscalateDetail>;
  'war-stagechange': CustomEvent<WarSpinnerStageChangeDetail>;
  'war-retry': CustomEvent<WarSpinnerRetryDetail>;
  'war-taskchange': CustomEvent<WarSpinnerTaskSummary>;
  'war-restore': CustomEvent<WarSpinnerRestoreDetail>;
  'war-spinner-message-change': CustomEvent<WarSpinnerMessageChangeDetail>;
  'war-spinner-stall': CustomEvent<WarSpinnerStallDetail>;
  'war-spinner-diagnostics': CustomEvent<WarSpinnerDiagnosticsEventDetail>;
}

export type WarSpinnerEventName = keyof WarSpinnerEventMap;

/** Event names in declaration order for listeners and documentation. */
export const spinnerEventNames: readonly WarSpinnerEventName[] = Object.freeze([
  'war-cancel',
  'war-countchange',
  'war-show',
  'war-hide',
  'war-timeout',
  'war-modechange',
  'war-settle',
  'war-escalate',
  'war-stagechange',
  'war-retry',
  'war-taskchange',
  'war-restore',
  'war-spinner-message-change',
  'war-spinner-stall',
  'war-spinner-diagnostics',
]);

/** Subscribes to a typed spinner event and returns the unsubscribe callback. */
export function listenSpinner<K extends WarSpinnerEventName>(
  element: EventTarget,
  name: K,
  listener: (event: WarSpinnerEventMap[K]) => void,
): () => void {
  const handler = (event: Event): void =>
    listener(event as WarSpinnerEventMap[K]);
  element.addEventListener(name, handler);
  return () => element.removeEventListener(name, handler);
}

/** Declarative property bag applied to a spinner instance. */
export interface WarSpinnerBinding {
  type?: WarSpinnerType;
  size?: string;
  variant?: WarSpinnerVariant;
  color?: WarSpinnerColor;
  label?: string;
  labelPlacement?: WarSpinnerLabelPosition;
  spinning?: boolean;
  active?: boolean;
  loading?: boolean;
  mode?: WarSpinnerMode;
  determinate?: boolean;
  value?: number;
  min?: number;
  max?: number;
  showValue?: boolean;
  decorative?: boolean;
  cancelable?: boolean;
  locale?: string;
  i18n?: WarSpinnerI18n;
}

/** Applies defined binding fields onto a `WarSpinner` element. */
export function applySpinnerBinding(
  element: WarSpinner,
  model: WarSpinnerBinding,
): void {
  if (model.type !== undefined) element.type = model.type;
  if (model.size !== undefined) element.size = model.size;
  if (model.variant !== undefined) element.variant = model.variant;
  if (model.color !== undefined) element.color = model.color;
  if (model.label !== undefined) element.label = model.label;
  if (model.labelPlacement !== undefined)
    element.labelPlacement = model.labelPlacement;
  if (model.spinning !== undefined) element.spinning = model.spinning;
  if (model.active !== undefined) element.active = model.active;
  if (model.loading !== undefined) element.loading = model.loading;
  if (model.mode !== undefined) element.mode = model.mode;
  if (model.determinate !== undefined) element.determinate = model.determinate;
  if (model.value !== undefined) element.value = model.value;
  if (model.min !== undefined) element.min = model.min;
  if (model.max !== undefined) element.max = model.max;
  if (model.showValue !== undefined) element.showValue = model.showValue;
  if (model.decorative !== undefined) element.decorative = model.decorative;
  if (model.cancelable !== undefined) element.cancelable = model.cancelable;
  if (model.locale !== undefined) element.locale = model.locale;
  if (model.i18n !== undefined) element.i18n = model.i18n;
}

/** Mounts a scoped `<war-spinner>` inside `container` and returns its cleanup handle. */
export function mountSpinner(
  container: Element,
  model: WarSpinnerBinding = {},
  options?: { prefix?: string; tagName?: string; registry?: CustomElementRegistry },
): { element: WarSpinner; destroy: () => void } {
  const tag = options?.tagName
    ? defineWarSpinner(options.tagName, { registry: options.registry })
    : registerSpinner({ prefix: options?.prefix, registry: options?.registry });
  const element = container.ownerDocument.createElement(tag) as WarSpinner;
  applySpinnerBinding(element, model);
  container.append(element);
  return {
    element,
    destroy: () => element.remove(),
  };
}

const htmlEscapes: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (char) => htmlEscapes[char] ?? char);

export interface RenderSpinnerOptions {
  tag?: string;
  size?: string;
  variant?: WarSpinnerVariant;
  color?: WarSpinnerColor;
  mode?: WarSpinnerMode;
  label?: string;
  labelPlacement?: 'top' | 'bottom' | 'start' | 'end';
  spinning?: boolean;
  active?: boolean;
  determinate?: boolean;
  value?: number;
  min?: number;
  max?: number;
  decorative?: boolean;
  locale?: string;
  dir?: 'ltr' | 'rtl' | 'auto';
  i18n?: WarSpinnerI18n;
}

const SSR_SIZE_REM: Readonly<Record<string, string>> = {
  xs: '1rem',
  sm: '1.5rem',
  md: '2rem',
  lg: '3rem',
  xl: '4rem',
};

const SSR_STYLES = `
@media (prefers-reduced-motion: reduce) {
  :host(:not([data-keep-motion])) * { animation: none !important; transition: none !important; }
}
:host {
  position: relative;
  display: inline-flex;
  align-items: center;
  vertical-align: middle;
  box-sizing: border-box;
}
.ring {
  inline-size: var(--war-spinner-size, 2rem);
  block-size: var(--war-spinner-size, 2rem);
  aspect-ratio: 1;
  flex: none;
  overflow: visible;
  fill: none;
  transform: rotate(-90deg);
}
.unit {
  display: inline-flex;
  align-items: center;
  gap: var(--war-spinner-gap, var(--war-space-xs, 0.25rem));
  min-inline-size: 0;
}
.unit.top { flex-direction: column-reverse; }
.unit.bottom { flex-direction: column; }
.unit.start { flex-direction: row-reverse; }
.stage {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.sr-only {
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  overflow: hidden;
  white-space: nowrap;
  clip-path: inset(50%);
}
.ring .track {
  stroke: var(--war-spinner-track, var(--war-spinner-track-color, var(--war-color-border-subtle)));
}
.ring .arc {
  stroke: currentColor;
  stroke-linecap: round;
}
`.trim();

/**
 * Deterministic Zero-CLS Server-Side Rendering markup with Declarative Shadow DOM
 * (`<template shadowrootmode="open">`). Safe to run in Node.js, Deno, and Edge workers
 * with zero runtime DOM references.
 */
export function renderSpinnerToString(
  options: RenderSpinnerOptions = {},
): string {
  const safeTag =
    (options.tag ?? 'war-spinner').replace(/[^a-z0-9-]/gi, '') || 'war-spinner';
  const sizeKey = (options.size ?? 'md').trim();
  const preset = SSR_SIZE_REM[sizeKey];
  const sizeCss = preset ?? (/^\d+(?:\.\d+)?$/.test(sizeKey) ? `${sizeKey}px` : sizeKey);
  const variant = options.variant ?? 'primary';
  const mode = options.mode ?? 'inline';
  const spinning = options.spinning !== false;
  const active = options.active !== false;
  const determinate = Boolean(options.determinate);
  const locale = options.locale?.trim() || 'en';
  const strings = resolveStrings(locale, options.i18n);
  const rawLabel = options.label?.trim();
  const resolvedLabel =
    rawLabel && rawLabel !== 'Loading'
      ? rawLabel
      : determinate
        ? strings.progressLabel
        : strings.loadingLabel;
  const role = options.decorative
    ? undefined
    : determinate
      ? 'progressbar'
      : 'status';

  const min = Number.isFinite(options.min) ? (options.min as number) : 0;
  const maxRaw = Number.isFinite(options.max) ? (options.max as number) : 100;
  const max = maxRaw > min ? maxRaw : min + 100;
  const clampedVal = Number.isFinite(options.value)
    ? Math.min(max, Math.max(min, options.value as number))
    : min;
  const fraction = determinate ? (clampedVal - min) / (max - min) : undefined;
  const percent = fraction !== undefined ? Math.round(fraction * 100) : undefined;
  const arc = fraction !== undefined ? Number((fraction * 100).toFixed(4)) : 25;

  const hostAttrs = [
    ` size="${escapeHtml(sizeKey)}"`,
    ` variant="${escapeHtml(variant)}"`,
    options.color ? ` color="${escapeHtml(options.color)}"` : '',
    ` mode="${escapeHtml(mode)}"`,
    spinning ? ' spinning' : ' spinning="false"',
    active ? ' active' : ' active="false"',
    determinate ? ' determinate' : '',
    options.value !== undefined ? ` value="${String(options.value)}"` : '',
    options.locale ? ` locale="${escapeHtml(locale)}"` : '',
    options.dir ? ` dir="${escapeHtml(options.dir)}"` : '',
    options.decorative
      ? ' aria-hidden="true"'
      : [
          role ? ` role="${role}"` : '',
          ` aria-label="${escapeHtml(resolvedLabel)}"`,
          ` aria-busy="${String(active)}"`,
          determinate && percent !== undefined
            ? ` aria-valuemin="${String(min)}" aria-valuemax="${String(max)}" aria-valuenow="${String(clampedVal)}" aria-valuetext="${escapeHtml(strings.progressValueText.replace('{value}', `${percent}%`))}"`
            : '',
        ].join(''),
  ].join('');

  const dasharray = `${arc} 100`;
  const placement = options.labelPlacement;
  const labelNode =
    placement && rawLabel
      ? `<span part="label" class="label">${escapeHtml(resolvedLabel)}</span>`
      : !determinate
        ? `<span part="label" class="sr-only">${escapeHtml(resolvedLabel)}</span>`
        : '';

  return `<${safeTag}${hostAttrs}><template shadowrootmode="open"><style>${SSR_STYLES}</style><span class="${`unit ${placement ?? ''}`.trim()}"><span part="base" class="stage" style="--war-spinner-size:${escapeHtml(sizeCss)}"><svg part="ring indicator" class="${determinate ? 'ring' : 'ring turning'}" style="inline-size:${escapeHtml(sizeCss)};block-size:${escapeHtml(sizeCss)};stroke-width:8" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><circle class="track" part="track" cx="50" cy="50" r="44"></circle><circle part="progress-arc" class="arc" cx="50" cy="50" r="44" pathLength="100" style="stroke-dasharray:${dasharray}"></circle></svg></span>${labelNode}</span></template></${safeTag}>`;
}

/** Alias of `renderSpinnerToString` matching the `renderToString()` SSR API convention. */
export const renderToString = renderSpinnerToString;

/** Alias of `renderSpinnerToString` matching `renderChipHtml()` conventions. */
export const renderSpinnerHtml = renderSpinnerToString;

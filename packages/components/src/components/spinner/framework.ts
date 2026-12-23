import { devWarn } from '../../base/dev-warn.js';
import { type WarSpinnerI18n } from './spinner-i18n.js';
import type { WarSpinnerMode } from './spinner-reliability.js';
import { WarSpinner,type WarSpinnerColor,type WarSpinnerLabelPosition,type WarSpinnerType,type WarSpinnerVariant } from './war-spinner.js';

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

export * from './spinner-framework-events.js';
export * from './spinner-framework-ssr.js';

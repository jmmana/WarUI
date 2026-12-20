import { devWarn } from '../../base/dev-warn.js';
import { WarCopyButton, type WarCopyBeforeEventDetail, type WarCopyDetail, type WarCopySuccessDetail, type WarCopyErrorDetail, type WarCopyStateDetail, type WarCopyEmptyDetail, type WarCopyClearDetail, type WarCopyInteractionDetail, type WarCopyFormat, type WarCopySize, type WarCopyVariant, type WarCopyMask, type WarCopyFallback, type WarCopyTooltipPlacement, type WarCopyToastPosition, type WarCopyAnimation, type WarCopyItem } from './war-copy-button.js';
import type { WarCopyLocaleChangeDetail } from './copy-i18n.js';
import type { WarTone, WarAppearance, WarShape } from '../../base/variants.js';

const VALID_CUSTOM_ELEMENT_TAG = /^[a-z][a-z0-9._-]*-[a-z0-9._-]*$/;

const scopedConstructors = new WeakMap<
  CustomElementRegistry,
  Map<string, CustomElementConstructor>
>();

const fallbackConstructors = new Map<string, CustomElementConstructor>();


function getConstructorMap(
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
export function getDefineWarCopyButton(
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
  const map = getConstructorMap(registry);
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
export function getRegisterCopyButton({
  prefix = 'war',
  registry,
}: { prefix?: string; registry?: CustomElementRegistry } = {}): string {
  return getDefineWarCopyButton(`${prefix}-copy-button`, { registry });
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


/** Adds an event listener to a copy button and returns the function that removes it. */
export function createCopyButtonListener<K extends WarCopyButtonEventName>(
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

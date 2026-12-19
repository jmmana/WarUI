import { syncValidity } from './slider-validation.js';
import { syncHostAttrs } from './slider-theming.js';
import { syncFormValue } from './slider-form-state.js';
import { formatExternalValue } from './slider-value.js';
import { getBounds } from './slider-option-getters.js';
import { isEmptyStateCheck } from './slider-validation-getters.js';
import { getEffectiveOrientation, getEffectiveDensity, getEffectiveStep } from './slider-scale-getters.js';
import { extractSliderSsrState, renderSliderSsrMarkup } from './slider-model.js';
import type { WarSliderHydrateDetail } from './slider-feature-event-types.js';
import type { SliderHost } from './slider-host.js';
import { handleCaptureBoundaryError } from './slider-reliability-ops.js';
import { syncReconcileFromRaw } from './slider-change.js';

/** Executes getSsrMarkup for the slider. */
export function getSsrMarkup(host: SliderHost): string {
  const { min, max } = getBounds(host);
  return renderSliderSsrMarkup({
    id: host.id || undefined,
    name: host.name || undefined,
    label: host.label || host.ariaLabel || undefined,
    value: host.internalRaw,
    defaultValue:
      host.defaultValue !== null &&
      host.defaultValue !== undefined &&
      typeof host.defaultValue !== 'object'
        ? host.defaultValue
        : undefined,
    min,
    max,
    step: getEffectiveStep(host),
    unit: host.unit || undefined,
    locale: host.locale || undefined,
    timeZone: host.timeZone || undefined,
    type: host.type,
    currency: host.currency || undefined,
    notation: host.notation,
    disabled: host.disabled,
    readOnly: host.readOnly,
    selected: host.selected,
    loading: host.loading || host.busy,
    empty: isEmptyStateCheck(host),
    theme: host.theme,
    density: getEffectiveDensity(host),
    orientation: getEffectiveOrientation(host),
    reverse: host.reverse,
  });
}

/** Executes hydrate for the slider. */
export function applyHydrate(host: SliderHost, emitEvent = true): boolean {
  return host.hydrateFromSsr(emitEvent);
}

/** Executes hydrateFromSsr for the slider. */
export function applyHydrateFromSsr(host: SliderHost, emitEvent = true): boolean {
  const ssrState = extractSliderSsrState(host);
  const isSsrElement =
    host.ssr ||
    host.hasAttribute('data-ssr-value') ||
    Boolean(host.querySelector('[data-ssr-fallback]'));
  let isMatched = true;
  if (ssrState) {
    if (ssrState.locale && !host.locale) {
      host.locale = ssrState.locale;
    }
    if (ssrState.timeZone && !host.timeZone) {
      host.timeZone = ssrState.timeZone;
    }
    if (ssrState.min !== null && host.min === null) {
      host.min = ssrState.min;
    }
    if (ssrState.max !== null && host.max === null) {
      host.max = ssrState.max;
    }
    if (ssrState.step !== null && host.step === null) {
      host.step = ssrState.step;
    }
    if (ssrState.value !== null && !host.hasExplicitValue) {
      host.hasExplicitValue = true;
      syncReconcileFromRaw(host, ssrState.value, false);
      host.value = formatExternalValue(host, host.internalRaw);
    } else if (ssrState.value !== null) {
      isMatched = Math.abs(ssrState.value - host.internalRaw) < 1e-6;
    }
  }
  host.isSsrHydrateMatched = isMatched;
  const fallback = host.querySelector('[data-ssr-fallback]');
  if (fallback) {
    fallback.remove();
  }
  if (isSsrElement) {
    host.isHydrated = true;
    syncHostAttrs(host);
  }
  if (emitEvent) {
    host.isSsrHydrateNotified = true;
    emitHydrateEvent(host, isMatched);
  }
  return isMatched;
}

/** Executes applyModelWithAdapter for the slider. */
export function applyModelWithAdapter(host: SliderHost, model: unknown, syncModelProp: boolean,): number | string | Date | null {
  if (syncModelProp) {
    host.model = model;
  }
  const adapter = host.adapter;
  if (!adapter) {
    if (
      typeof model === 'number' ||
      typeof model === 'string' ||
      model instanceof Date
    ) {
      host.value = model;
      return host.getValue();
    }
    return null;
  }
  if (model === null || model === undefined) {
    return null;
  }
  try {
    applyAdapterExtras(adapter, model, host);
    const converted = adapter.fromModel(model);
    if (converted === null || converted === undefined) {
      return null;
    }
    const parsed = host.parseExternalInput(converted);
    if (parsed === null) return null;
    host.hasExplicitValue = true;
    host.valueKind = parsed.kind;
    syncReconcileFromRaw(host, parsed.raw, false);
    host.value = formatExternalValue(host, host.internalRaw);
    host.lastGoodRawValue = host.internalRaw;
    host.lastGoodExternalValue = host.getValue();
    syncFormValue(host);
    syncValidity(host);
    syncHostAttrs(host);
    host.requestUpdate();
    return host.getValue();
  } catch (err) {
    handleCaptureBoundaryError(host, 'adapter', err);
    return host.lastGoodExternalValue;
  }
}

/** Applies the bounds and stops an adapter extracts from the model. */
function applyAdapterExtras(adapter: { name?: string; fromModel(model: unknown): number | string | Date | null | undefined; toModel(value: number | string | Date, previousModel?: unknown): unknown; extractStops?(model: unknown): readonly (string | number | Record<string, unknown>)[] | null; extractBounds?(model: unknown): { min?: number; max?: number; step?: number; } | null; }, model: NonNullable<unknown>, host: SliderHost) {
  const extractedBounds = adapter.extractBounds?.(model);
  if (extractedBounds) {
    if (typeof extractedBounds.min === 'number') host.min = extractedBounds.min;
    if (typeof extractedBounds.max === 'number') host.max = extractedBounds.max;
    if (typeof extractedBounds.step === 'number') host.step = extractedBounds.step;
  }
  const extractedStops = adapter.extractStops?.(model);
  if (extractedStops) {
    host.stops = extractedStops;
  }
}

/** Executes fromModel for the slider. */
export function parseFromModel<TModel = unknown>(host: SliderHost, model: TModel): number | string | Date | null {
  return applyModelWithAdapter(host, model, true);
}

/** Executes toModel for the slider. */
export function formatToModel<TModel = unknown>(host: SliderHost, previousModel?: TModel): TModel {
  const current = host.getValue();
  if (!host.adapter) {
    return current as unknown as TModel;
  }
  const base = previousModel !== undefined ? previousModel : host.model;
  return host.adapter.toModel(current, base) as TModel;
}

/** Executes getModel for the slider. */
export function getModel<TModel = unknown>(host: SliderHost): TModel {
  return host.toModel<TModel>();
}

/** Executes emitHydrateEvent for the slider. */
export function emitHydrateEvent(host: SliderHost, matched: boolean): void {
  const { min, max } = getBounds(host);
  host.dispatchEvent(
    new CustomEvent<WarSliderHydrateDetail>('war-slider-hydrate', {
      detail: {
        value: host.getValue(),
        rawValue: host.internalRaw,
        min,
        max,
        matched,
      },
      bubbles: true,
      composed: true,
    }),
  );
}

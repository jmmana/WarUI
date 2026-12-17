import { getNormalizedStops, getBounds } from './slider-option-getters.js';
import { getEffectiveAxis, getEffectiveScale, getEffectiveType } from './slider-locale-props.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { computeTicks, findActiveZone, normalizeMarkers, normalizeMarks, normalizeZones, resolveCoarseStep, resolveFineStep, resolvePrecision, resolveStep, type NormalizedSliderMark, type NormalizedSliderMarker, type NormalizedSliderZone, type WarSliderTick } from './slider-model.js';
import { inheritedSliderDensity } from './slider-theme.js';
import type { SliderHost } from './slider-host.js';
import { formatRawValue } from './slider-format.js';

/** Computes the normalizedMarks value for the slider. */
export function getNormalizedMarks(host: SliderHost): NormalizedSliderMark[] {
  const { min, max } = getBounds(host);
  return normalizeMarks(
    host.marks,
    (input) => host.parseExternalInput(input)?.raw ?? null,
    min,
    max,
  );
}

/** Computes the normalizedZones value for the slider. */
export function getNormalizedZones(host: SliderHost): NormalizedSliderZone[] {
  const { min, max } = getBounds(host);
  return normalizeZones(
    host.zones,
    (input) => host.parseExternalInput(input)?.raw ?? null,
    min,
    max,
  );
}

/** Computes the normalizedMarkers value for the slider. */
export function getNormalizedMarkers(host: SliderHost): NormalizedSliderMarker[] {
  const { min, max } = getBounds(host);
  return normalizeMarkers(
    host.markers,
    (input) => host.parseExternalInput(input)?.raw ?? null,
    min,
    max,
  );
}

/** Computes the activeZone value for the slider. */
export function getActiveZone(host: SliderHost): NormalizedSliderZone | null {
  return findActiveZone(host.internalRaw, getNormalizedZones(host));
}

/** Computes the computedTicks value for the slider. */
export function getComputedTicks(host: SliderHost): WarSliderTick[] {
  const { min, max } = getBounds(host);
  return computeTicks({
    ticks: host.ticks,
    minorTicks: host.minorTicks,
    min,
    max,
    step: getEffectiveStep(host),
    scale: getEffectiveScale(host),
    scaleExponent: host.scaleExponent,
    scaleFn: host.scaleFn,
    axis: getEffectiveAxis(host),
    type: getEffectiveType(host),
    locale: host.resolvedLocale,
    timeZone: host.timeZone,
    trackWidth: host.trackWidth,
    formatTick: (raw) => formatRawValue(host, raw, false),
    tickFormat: host.tickFormat,
  });
}

/** Computes the effectiveStep value for the slider. */
export function getEffectiveStep(host: SliderHost): number {
  if (host.step === null && getNormalizedStops(host).length === 0) {
    if (host.speed) return 0.25;
    if (host.rating) return 1;
  }
  return resolveStep(
    host.step,
    getEffectiveType(host),
    getNormalizedStops(host).length,
  );
}

/** Computes the effectiveFineStep value for the slider. */
export function getEffectiveFineStep(host: SliderHost): number {
  return resolveFineStep(
    host.fineStep,
    getEffectiveStep(host),
    getEffectiveType(host),
    getNormalizedStops(host).length,
  );
}

/** Computes the effectiveCoarseStep value for the slider. */
export function getEffectiveCoarseStep(host: SliderHost): number {
  const { min, max } = getBounds(host);
  return resolveCoarseStep(
    host.coarseStep,
    getEffectiveStep(host),
    max - min,
    getNormalizedStops(host).length,
  );
}

/** Computes the effectivePrecision value for the slider. */
export function getEffectivePrecision(host: SliderHost): number {
  return resolvePrecision(
    host.precision,
    getEffectiveStep(host),
    getBounds(host).min,
    getEffectiveType(host),
  );
}

/** Computes the effectiveOrientation value for the slider. */
export function getEffectiveOrientation(host: SliderHost): 'horizontal' | 'vertical' {
  return host.orientation === 'vertical' ? 'vertical' : 'horizontal';
}

/** Computes the effectiveSize value for the slider. */
export function getEffectiveSize(host: SliderHost): 'sm' | 'md' | 'lg' {
  return host.size === 'sm' || host.size === 'lg' ? host.size : 'md';
}

/** Computes the effectiveDensity value for the slider. */
export function getEffectiveDensity(host: SliderHost): | 'default' | 'compact' | 'comfortable' | 'spacious' {
  if (
    host.density === 'compact' ||
    host.density === 'comfortable' ||
    host.density === 'spacious'
  ) {
    return host.density;
  }
  const inherited = host.isConnected ? inheritedSliderDensity(host) : undefined;
  if (inherited) return inherited;
  const configured = WarUIConfig.get().density;
  if (
    configured === 'compact' ||
    configured === 'comfortable' ||
    configured === 'spacious'
  ) {
    return configured;
  }
  return 'default';
}

/** Computes the effectiveVariant value for the slider. */
export function getEffectiveVariant(host: SliderHost): 'filled' | 'outlined' | 'minimal' {
  return host.variant === 'outlined' || host.variant === 'minimal'
    ? host.variant
    : 'filled';
}

/** Computes the effectiveThumbShape value for the slider. */
export function getEffectiveThumbShape(host: SliderHost): | 'circle' | 'square' | 'pill' | 'diamond' | 'bar' {
  if (
    host.thumbShape === 'square' ||
    host.thumbShape === 'pill' ||
    host.thumbShape === 'diamond' ||
    host.thumbShape === 'bar'
  ) {
    return host.thumbShape;
  }
  return 'circle';
}

/** Computes the effectiveLabelPosition value for the slider. */
export function getEffectiveLabelPosition(host: SliderHost): 'top' | 'bottom' | 'start' | 'end' {
  if (
    host.labelPosition === 'bottom' ||
    host.labelPosition === 'start' ||
    host.labelPosition === 'end'
  ) {
    return host.labelPosition;
  }
  return 'top';
}

/** Computes the effectiveShape value for the slider. */
export function getEffectiveShape(host: SliderHost): 'linear' | 'arc' | 'circle' {
  if (host.shape === 'arc' || host.shape === 'circle') return host.shape;
  return 'linear';
}

/** Computes the effectivePopoverPlacement value for the slider. */
export function getEffectivePopoverPlacement(host: SliderHost): 'bottom' | 'top' | 'start' | 'end' {
  if (
    host.popoverPlacement === 'top' ||
    host.popoverPlacement === 'start' ||
    host.popoverPlacement === 'end'
  ) {
    return host.popoverPlacement;
  }
  return 'bottom';
}

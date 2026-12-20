import { resolveDirection,resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { WarUITestMode } from '../../base/dev-warn.js';
import { closestAttribute } from '../../base/locale-watch.js';
import { clamp,enumOr } from '../../base/variants.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { spinnerProviderValues } from './spinner-config.js';
import { DEFAULT_TRANSITION_MS,TYPES } from './spinner-constants.js';
import type { SpinnerHost } from './spinner-host.js';
import type { WarSpinnerStrings } from './spinner-i18n.js';
import { createFormatter,interpolate,resolveStrings } from './spinner-i18n.js';
import { sanitizeSpinnerValue } from './spinner-reliability.js';
import type { ValueFormatter } from './spinner-shared.js';
import { boundedInt,formatValue,fractionOf } from './spinner-shared.js';
import type { WarSpinnerType } from './spinner-types.js';

/** Computes artwork for WarSpinner. */
export function artwork(host: SpinnerHost): Element | null {
  return (
    host.querySelector(':scope > [slot="artwork"]') ??
    host.querySelector(':scope > [slot="indicator"]')
  );
}

/** Computes resolvedKind for WarSpinner. */
export function resolvedKind(host: SpinnerHost): WarSpinnerType | 'artwork' | 'image' {
  if (host.artwork) return 'artwork';
  if (host.src && !host.imageFailed) return 'image';
  if (host.progressive || host.segmentCount > 0) return 'ring';
  return enumOr(host.type, TYPES, 'ring');
}

/** Computes resolvedLocale for WarSpinner. */
export function resolvedLocale(host: SpinnerHost): string {
  const config = WarUIConfig.get();
  const provider = host.isConnected ? spinnerProviderValues(host) : undefined;
  return resolveLocale(host.locale, host.i18n?.locale, [
    provider?.locale ?? '',
    config.locale ?? '',
    closestAttribute(host, 'lang') ?? '',
  ]);
}

/** Computes resolvedDirection for WarSpinner. */
export function resolvedDirection(host: SpinnerHost): 'ltr' | 'rtl' {
  const own = host.getAttribute('dir')?.trim().toLowerCase();
  if (own === 'ltr' || own === 'rtl') return own;
  if (own === 'auto') return resolveDirection(host.resolvedLocale, 'auto');
  const inherited = closestAttribute(
    host,
    'dir',
    (value) => value === 'ltr' || value === 'rtl',
    false,
  );
  return inherited === 'rtl' ? 'rtl' : 'ltr';
}

/** Computes strings for WarSpinner. */
export function strings(host: SpinnerHost): WarSpinnerStrings {
  const provider = host.isConnected ? spinnerProviderValues(host) : undefined;
  return resolveStrings(
    host.resolvedLocale,
    WarUIConfig.get().i18n,
    provider?.i18n,
    host.i18n,
  );
}

/** Computes formatter for WarSpinner. */
export function formatter(host: SpinnerHost): ValueFormatter {
  return createFormatter(
    host.resolvedLocale,
    host.numberingSystem,
    host.formatOptions,
  );
}

/** Computes stepActive for WarSpinner. */
export function stepActive(host: SpinnerHost): boolean {
  return (
    host.segmentCount === 0 &&
    typeof host.totalSteps === 'number' &&
    Number.isFinite(host.totalSteps)
  );
}

/** Computes stepPercent for WarSpinner. */
export function stepPercent(host: SpinnerHost): number | undefined {
  if (!host.stepActive || host.value !== 0) return undefined;
  const total = host.totalSteps as number;
  const current = Number.isFinite(host.currentStep)
    ? (host.currentStep as number)
    : 0;
  if (total <= 0) return 0;
  return Math.round(Math.min(1, Math.max(0, current / total)) * 100);
}

/** Computes stepText for WarSpinner. */
export function stepText(host: SpinnerHost): string {
  const total = Math.max(0, Math.round(host.totalSteps ?? 0));
  const raw = Number.isFinite(host.currentStep)
    ? Math.round(host.currentStep as number)
    : 0;
  const formatter = host.formatter;
  return interpolate(host.strings.stepOfTotal, {
    current: formatter.number(Math.min(Math.max(0, raw), total)),
    total: formatter.number(total),
  });
}

/** Computes progressive for WarSpinner. */
export function progressive(host: SpinnerHost): boolean {
  return host.determinate || host.stepActive;
}

/** Computes segmentCount for WarSpinner. */
export function segmentCount(host: SpinnerHost): number {
  return boundedInt(host.segments, 0, 24, 0);
}

/** Computes isProgress for WarSpinner. */
export function isProgress(host: SpinnerHost): boolean {
  return (
    host.progressive ||
    host.segmentCount > 0 ||
    (host.revealProgress && host.resolvedKind === 'image')
  );
}

/** Computes range for WarSpinner. */
export function range(host: SpinnerHost): { min: number; max: number } {
  const min = Number.isFinite(host.min) ? host.min : 0;
  const max = Number.isFinite(host.max) ? host.max : 100;
  return { min, max: Math.max(min, max) };
}

/** Computes resolvedValue for WarSpinner. */
export function resolvedValue(host: SpinnerHost): number {
  const { min, max } = host.range;
  const steps = host.stepPercent;
  if (steps !== undefined) return min + ((max - min) * steps) / 100;
  return host.segmentCount > 0
    ? boundedInt(host.activeSegments, 0, host.segmentCount, 0)
    : sanitizeSpinnerValue(host.value, min, max);
}

/** Computes fraction for WarSpinner. */
export function fraction(host: SpinnerHost): number {
  const { min, max } = host.range;
  const steps = host.stepPercent;
  if (steps !== undefined) return steps / 100;
  return host.segmentCount > 0
    ? host.resolvedValue / host.segmentCount
    : fractionOf(host.resolvedValue, min, max);
}

/** Computes valueText for WarSpinner. */
export function valueText(host: SpinnerHost): string {
  const segmented = host.segmentCount > 0;
  const format = host.valueFormat?.trim();
  if (!format && host.stepActive) return host.stepText;
  const { min, max } = segmented
    ? { min: 0, max: host.segmentCount }
    : host.range;
  return formatValue(
    format || (segmented ? '{value}/{max}' : 'percent'),
    host.resolvedValue,
    min,
    max,
    host.formatter,
  );
}

/** Computes ariaValueText for WarSpinner. */
export function ariaValueText(host: SpinnerHost): string {
  if (host.valueFormat?.trim()) return host.valueText;
  const strings = host.strings;
  if (host.segmentCount > 0) {
    const formatter = host.formatter;
    return interpolate(strings.countOfTotal, {
      current: formatter.number(host.resolvedValue),
      total: formatter.number(host.segmentCount),
    });
  }
  if (host.stepActive) return host.stepText;
  return interpolate(strings.progressValueText, { value: host.valueText });
}

/** Computes resolvedTransition for WarSpinner. */
export function resolvedTransition(host: SpinnerHost): number {
  if (
    host.smoothProgress === false ||
    host.reducedMotion ||
    WarUITestMode.instantTransitions
  ) {
    return 0;
  }
  return clamp(host.transitionDuration, 0, 10000, DEFAULT_TRANSITION_MS);
}

/** Handles handleMotionChange callback for WarSpinner. */
export function handleMotionChange(host: SpinnerHost, event: { matches: boolean }): void {
  host.motionReduced = event.matches;
}

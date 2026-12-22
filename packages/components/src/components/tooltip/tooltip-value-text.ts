import type { TooltipHost } from './tooltip-host.js';
import { getTooltipInternals } from './tooltip-internals.js';
import { inheritedDirection, tooltipValueText, validLocale } from './tooltip-locale.js';
import { getExplicitDirection } from './tooltip-text-formatting.js';

/** Computes language for WarTooltip. @exception default-path */
export function getLanguage(host: TooltipHost): string {
  return (
    validLocale(host.fixedLocale) ??
    validLocale(host.locale) ??
    host.localize.locale
  );
}

/** Executes formatValue for WarTooltip. @exception default-path */
export function formatValue(host: TooltipHost, long = false): string {
  const internals = getTooltipInternals(host);
  if (!Number.isFinite(host.value)) return '';
  return internals.rel.guard(
    'formatter',
    () => getValueText(host, long),
    String(host.value),
    false,
  );
}

/** Executes valueText for WarTooltip. */
export function getValueText(host: TooltipHost, long: boolean): string {
  return tooltipValueText(
    {
      value: host.value,
      format: host.format,
      locale: getLanguage(host),
      numberingSystem: host.numberingSystem,
      numberFormat: host.numberFormat,
      dateFormat: host.dateFormat,
      calendar: host.calendar,
      timeZone: host.timeZone || (host.fixedLocale ? 'UTC' : host.timeZone),
      relativeDate: host.relativeDate,
      currency: host.currency,
      unit: host.unit,
      unitSystem: host.unitSystem,
    },
    long,
  );
}

/** Executes currentDirection for WarTooltip. @exception default-path */
export function getCurrentDirection(host: TooltipHost): 'ltr' | 'rtl' {
  return (
    getExplicitDirection(host) ??
    inheritedDirection(host) ??
    host.localize.direction
  );
}

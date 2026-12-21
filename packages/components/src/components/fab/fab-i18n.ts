import type { FabHost } from './fab-host.js';
import { formatFabMessage } from './fab-messages.js';
import type { WarFabMessages } from './fab-messages.js';
import { fabPseudoLocalize } from './fab-platform.js';

/** Executes text for WarFab. */
export function getText(host: FabHost, key: keyof WarFabMessages, values: Record<string, string | number> = {},): string {
  return getShownText(host, formatFabMessage(
      key,
      host.localize.locale,
      values,
      host.messages,
      (value) => formatNumber(host, value),
    ));
}

/** Executes formatNumber for WarFab. */
export function formatNumber(host: FabHost, value: number, options: Intl.NumberFormatOptions = {},): string {
  const system = host.numberingSystem;
  try {
    return new Intl.NumberFormat(host.localize.locale, {
      ...host.numberFormat,
      ...options,
      ...(system ? { numberingSystem: system } : {}),
    }).format(value);
  } catch {
    return String(value);
  }
}

/** Executes shownText for WarFab. */
export function getShownText(host: FabHost, text: string): string {
  return host.pseudoLocale ? fabPseudoLocalize(text) : text;
}

/** Computes formattedTimestamp for WarFab. */
export function formatTimestamp(host: FabHost): string {
  const date = new Date(host.timestamp ?? Number.NaN);
  if (Number.isNaN(date.getTime())) return '';
  try {
    return new Intl.DateTimeFormat(host.localize.locale, {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: host.timeZone || undefined,
      calendar: host.calendar || undefined,
      numberingSystem: host.numberingSystem || undefined,
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import type { AvatarHost } from './avatar-host.js';
import {
  abbreviateLocaleLabel,
  formatLocaleDate,
  formatLocaleNumber,
  pseudoLocalize,
  sortLocaleLabels,
  textDirection,
} from './avatar-locale.js';

/** Executes setLocale for WarAvatar. */
export function setLocale(host: AvatarHost, locale: string): void {
  host.locale = resolveLocale(locale);
  host.lang = host.locale;
  host.requestUpdate();
}

/** Executes setMessages for WarAvatar. */
export function setMessages(host: AvatarHost, messages: Readonly<Record<string, unknown>>, locale = host.locale || host.i18n.locale): Record<string, string[]> {
  const rejected = host.avatarMessages.register(locale, messages);
  host.messages = messages;
  host.requestUpdate();
  return rejected;
}

/** Executes formatMessage for WarAvatar. */
export function formatMessage(host: AvatarHost, key: string, values: Record<string, string | number> = {}): string {
  const value = host.avatarMessages.format(key, host.locale || host.i18n.locale, values);
  return host.pseudoLocale ? pseudoLocalize(value) : value;
}

/** Executes formatNumber for WarAvatar. */
export function formatNumber(host: AvatarHost, value: number, options: Intl.NumberFormatOptions = {}): string {
  return formatLocaleNumber(value, host.locale || host.i18n.locale, { ...host.numberFormat, ...options }, host.numberingSystem);
}

/** Executes formatDate for WarAvatar. */
export function formatDate(host: AvatarHost, value: string | number | Date, options: Intl.DateTimeFormatOptions = {}): string {
  return formatLocaleDate(value, host.locale || host.i18n.locale, { calendar: host.calendar, timeZone: host.timeZone, ...options });
}

/** Executes sortLabels for WarAvatar. */
export function getSortedLabels(host: AvatarHost, values: readonly string[]): string[] {
  return sortLocaleLabels(values, host.locale || host.i18n.locale);
}

/** Executes abbreviateLabel for WarAvatar. */
export function formatAbbreviatedLabel(host: AvatarHost, value: string, maximum = 24): string {
  return abbreviateLocaleLabel(value, maximum, host.locale || host.i18n.locale);
}

/** Computes resolvedTextDirection for WarAvatar. */
export function getTextDirection(host: AvatarHost): 'ltr' | 'rtl' {
  return textDirection(`${host.label ?? ''} ${host.subtitle ?? ''}`) ?? host.i18n.direction;
}

/** Executes formatLastSeen for WarAvatar. */
export function formatLastSeen(host: AvatarHost, now = Date.now()): string {
  const timestamp = Date.parse(host.lastSeen ?? '');
  if (!Number.isFinite(timestamp)) return '';
  const seconds = (timestamp - now) / 1000;
  const units: Array<[number, Intl.RelativeTimeFormatUnit]> = [
    [31_536_000, 'year'], [2_592_000, 'month'], [86_400, 'day'],
    [3_600, 'hour'], [60, 'minute'],
  ];
  const match = units.find(([size]) => Math.abs(seconds) >= size);
  const threshold = match?.[0] ?? 1;
  const unit: Intl.RelativeTimeFormatUnit = match?.[1] ?? 'second';
  const locale = host.lang || host.i18n.locale || 'en';
  try {
    return new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(Math.round(seconds / threshold), unit);
  } catch {
    return new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(Math.round(seconds / threshold), unit);
  }
}

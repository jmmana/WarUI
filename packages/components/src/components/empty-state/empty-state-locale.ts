import { formatDate, formatRelativeTime } from '@warlockcode/warui-core/i18n/formatters';
import { resolveDirection, resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { getEmptyStateMessage, localizedNumber, shortenText, type WarEmptyStateMessageKey, type WarEmptyStateMessages } from './empty-state-messages.js';
import { html, nothing } from 'lit';
import { clamp } from '../../base/variants.js';
import { defaultEmptyStateClock } from './reliability.js';
import { text } from './empty-state-constants.js';
import type { EmptyStateHost } from './empty-state-host.js';

/** Executes setMessages for WarEmptyState. */
export function setMessages(host: EmptyStateHost, messages: WarEmptyStateMessages): void {
  host.messages = messages;
}

/** Computes activeLocale for WarEmptyState. @exception default-path */
export function activeLocale(host: EmptyStateHost): string {
  return resolveLocale(
    text(host.fixedLocale) || text(host.locale),
    host.lang ||
      host.parentElement?.closest('[lang]')?.getAttribute('lang') ||
      host.ownerDocument.documentElement.lang,
  );
}

/** Computes messageDirection for WarEmptyState. @exception default-path */
export function messageDirection(host: EmptyStateHost): 'ltr' | 'rtl' {
  const inherited =
    host.parentElement?.closest('[dir]')?.getAttribute('dir') ||
    host.ownerDocument.documentElement.dir;
  return resolveDirection(
    host.activeLocale,
    host.pseudoLocale ? 'rtl' : host.dir,
    inherited,
  );
}

/** Computes numberOptions for WarEmptyState. @exception default-path */
export function numberOptions(host: EmptyStateHost): Intl.NumberFormatOptions {
  return {
    ...host.numberFormat,
    ...(host.numberingSystem
      ? { numberingSystem: host.numberingSystem }
      : {}),
  };
}

/** Executes message for WarEmptyState. @exception default-path */
export function getMessageText(host: EmptyStateHost, key: WarEmptyStateMessageKey, values: Readonly<Record<string, string | number>> = {},): string {
  return getEmptyStateMessage(
    key,
    host.activeLocale,
    host.messages,
    values,
    host.numberOptions,
    host.pseudoLocale,
  );
}

/** Computes formattedMetric for WarEmptyState. @exception default-path */
export function formattedMetric(host: EmptyStateHost): string {
  if (typeof host.metric !== 'number' || !Number.isFinite(host.metric))
    return '';
  const currency = text(host.currency);
  const unit = text(host.unit);
  return localizedNumber(host.metric, host.activeLocale, {
    ...host.numberOptions,
    ...(currency
      ? { style: 'currency', currency }
      : unit
        ? { style: 'unit', unit }
        : {}),
  });
}

/** Executes isolate for WarEmptyState. */
export function formatIsolate(host: EmptyStateHost, value: string) {
  const preview =
    host.abbreviate === undefined
      ? value
      : shortenText(
          value,
          host.activeLocale,
          clamp(host.abbreviate, 4, 1000, 1000),
        );
  return host.bidi === false
    ? preview
    : html`<bdi title=${preview === value ? nothing : value}
>${preview}</bdi
>`;
}

/** Computes formattedDate for WarEmptyState. */
export function formattedDate(host: EmptyStateHost): string {
  const value = text(host.date);
  if (!/^\d{4}-\d{2}-\d{2}(?:T.+)?$/.test(value)) return '';
  const date = new Date(value);
  if (!Number.isFinite(date.valueOf())) return '';
  const dateOnly = value.length === 10;
  const locale = host.activeLocale;
  if (host.relativeDate) {
    return formatRelativeTime(
      Math.round(
        (date.valueOf() - (host.clock ?? defaultEmptyStateClock).now()) /
          86_400_000,
      ),
      'day',
      locale,
      { numeric: 'auto' },
    );
  }
  const defaults = dateOnly
    ? ({ dateStyle: 'long', timeZone: 'UTC' } as const)
    : ({
        dateStyle: 'long',
        timeStyle: 'short',
        ...(host.fixedLocale ? { timeZone: 'UTC' } : {}),
      } as const);
  try {
    return formatDate(date, locale, {
      ...(host.dateFormat ?? defaults),
      ...(dateOnly
        ? { timeZone: 'UTC' }
        : host.timeZone
          ? { timeZone: host.timeZone }
          : {}),
      ...(host.calendar ? { calendar: host.calendar } : {}),
      ...(host.numberingSystem
        ? { numberingSystem: host.numberingSystem }
        : {}),
    });
  } catch {
    return formatDate(date, locale, defaults);
  }
}
export { getMessageText as message };
export { formatIsolate as isolate };

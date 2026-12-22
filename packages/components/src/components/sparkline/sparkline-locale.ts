import { closestAttribute } from '../../base/locale-watch.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { stats } from './sparkline-core.js';
import { sparklineMessages, type WarSparklineMessages } from './sparkline-messages.js';
import type { SparklineHost } from './sparkline-host.js';

/** Canonical locale from the element, the config or the nearest `lang`. */
export function resolvedLocale(host: SparklineHost): string {
  const wanted =
    host.locale ||
    WarUIConfig.get().locale ||
    closestAttribute(host, 'lang') ||
    'en';
  try {
    return Intl.getCanonicalLocales(wanted)[0]!;
  } catch {
    return 'en';
  }
}

/** Component messages of the locale with global and element overrides. */
export function text(host: SparklineHost): WarSparklineMessages {
  return sparklineMessages(host.resolvedLocale, {
    ...WarUIConfig.get().i18n,
    ...host.messages,
  });
}

/** Executes formatValue for WarSparkline. */
export function formatValue(host: SparklineHost, value: number | null): string {
  if (value === null) return '—';
  if (typeof host.valueFormat === 'function') return host.valueFormat(value);
  const options: Intl.NumberFormatOptions & { numberingSystem?: string } = {
    ...(host.compact ? { notation: 'compact' } : {}),
    ...(host.currency ? { style: 'currency', currency: host.currency } : {}),
    ...(host.unit ? { style: 'unit', unit: host.unit } : {}),
    ...host.valueFormat,
    ...(host.numberingSystem
      ? { numberingSystem: host.numberingSystem }
      : {}),
  };
  try {
    return new Intl.NumberFormat(host.resolvedLocale, options).format(value);
  } catch {
    // An unknown unit identifier is shown as a plain suffix.
    const plain = new Intl.NumberFormat(host.resolvedLocale).format(value);
    return host.unit ? `${plain} ${host.unit}` : plain;
  }
}

/** Executes formatDate for WarSparkline. */
export function formatDate(host: SparklineHost, value: number): string {
  const calendar = host.calendarSystem || host.calendar;
  const locale = new Intl.Locale(host.resolvedLocale, {
    ...(calendar ? { calendar } : {}),
    ...(host.numberingSystem
      ? { numberingSystem: host.numberingSystem }
      : {}),
  }).toString();
  try {
    return new Intl.DateTimeFormat(locale, {
      ...(host.dateFormat ?? { dateStyle: 'medium' }),
      ...(host.timeZone ? { timeZone: host.timeZone } : {}),
    }).format(value);
  } catch {
    return new Date(value).toISOString();
  }
}

/** Executes getSummary for WarSparkline. */
export function getSummary(host: SparklineHost): string {
  host.build();
  return host.summaryText();
}

/** Executes summaryText for WarSparkline. */
export function summaryText(host: SparklineHost): string {
  const points = host.model[0]?.all ?? [];
  if (host.summaryFn) return host.summaryFn(points);
  const text = host.text;
  const info = stats(points, host.trendFrom);
  if (!info) return text.empty;
  const parts = host.summaryParts.split(/[\s,]+/);
  const category = new Intl.PluralRules(host.resolvedLocale).select(
    info.count,
  );
  const plural =
    category === 'one'
      ? text.pointsOne
      : category === 'few' && text.pointsFew
        ? text.pointsFew
        : category === 'many' && text.pointsMany
          ? text.pointsMany
          : text.pointsOther;
  const values: Record<string, string> = {
    direction: text[host.trendDirection(info.delta)],
    min: host.formatValue(info.min),
    max: host.formatValue(info.max),
    last: host.formatValue(info.last),
    count: host.formatCount(info.count),
  };
  const fill = (template: string) =>
    template.replace(/\{(\w+)\}/g, (all, key: string) => values[key] ?? all);
  return [
    parts.includes('count') ? fill(plural) : '',
    parts.includes('direction') ? fill(text.summaryDirection) : '',
    parts.includes('extremes') ? fill(text.summaryExtremes) : '',
    parts.includes('last') ? fill(text.summaryLast) : '',
  ]
    .filter(Boolean)
    .join(' ');
}

/** Executes formatCount for WarSparkline. */
export function formatCount(host: SparklineHost, count: number): string {
  return new Intl.NumberFormat(host.resolvedLocale, {
    ...(host.numberingSystem
      ? { numberingSystem: host.numberingSystem }
      : {}),
  }).format(count);
}

/** Executes setMessages for WarSparkline. */
export function setMessages(host: SparklineHost, messages: Partial<WarSparklineMessages>): void {
  host.messages = messages;
}

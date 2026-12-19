import { formatDate, formatNumber } from '@warlockcode/warui-core/i18n/formatters';
import { normalizeDigits } from '@warlockcode/warui-core/i18n/digits';
import type { DividerHost } from './divider-host.js';
import type { WarDivider } from './war-divider.js';

/** Executes convertUnit for WarDivider. */
export function convertUnit(host: DividerHost, value: number, unit: string, system: string | undefined,): { value: number; unit: string } {
  const conversions: Record<
    string,
    {
      target: string;
      system: 'metric' | 'imperial';
      convert: (n: number) => number;
    }
  > = {
    kilometer: {
      target: 'mile',
      system: 'metric',
      convert: (n) => n * 0.621371,
    },
    mile: {
      target: 'kilometer',
      system: 'imperial',
      convert: (n) => n * 1.609344,
    },
    meter: { target: 'foot', system: 'metric', convert: (n) => n * 3.28084 },
    foot: { target: 'meter', system: 'imperial', convert: (n) => n * 0.3048 },
    kilogram: {
      target: 'pound',
      system: 'metric',
      convert: (n) => n * 2.204623,
    },
    pound: {
      target: 'kilogram',
      system: 'imperial',
      convert: (n) => n * 0.453592,
    },
    celsius: {
      target: 'fahrenheit',
      system: 'metric',
      convert: (n) => (n * 9) / 5 + 32,
    },
    fahrenheit: {
      target: 'celsius',
      system: 'imperial',
      convert: (n) => ((n - 32) * 5) / 9,
    },
  };
  const conversion = conversions[unit];
  return conversion && system && conversion.system !== system
    ? { value: conversion.convert(value), unit: conversion.target }
    : { value, unit };
}

/** Executes abbreviateLabel for WarDivider. */
export function abbreviateLabel(host: DividerHost, value: string, max = 24): string {
  const Segmenter = (
    Intl as typeof Intl & {
      Segmenter?: new (
        locale?: string,
        options?: { granularity: 'grapheme' },
      ) => { segment(input: string): Iterable<{ segment: string }> };
    }
  ).Segmenter;
  const graphemes = (text: string) =>
    Segmenter
      ? [
          ...new Segmenter(host.effectiveLocale, {
            granularity: 'grapheme',
          }).segment(text),
        ].map((part) => part.segment)
      : Array.from(text);
  const chars = graphemes(value);
  if (max < 2 || chars.length <= max) return value;
  const words = value.trim().split(/\s+/).filter(Boolean);
  if (words.length > 1)
    return words
      .map((word) => graphemes(word)[0] ?? '')
      .join('')
      .toLocaleUpperCase(host.effectiveLocale);
  const keep = max - 1;
  const head = Math.ceil(keep / 2);
  return `${chars.slice(0, head).join('')}…${chars.slice(chars.length - (keep - head)).join('')}`;
}

/** Executes formatValue for WarDivider. */
export function formatValue(host: DividerHost, value: number): string {
  const locale = host.effectiveLocale;
  const options = {
    ...host.numberFormat,
    ...(host.numberingSystem
      ? { numberingSystem: host.numberingSystem }
      : {}),
  };
  try {
    if (host.currency)
      return new Intl.NumberFormat(locale, {
        ...options,
        style: 'currency',
        currency: host.currency,
      }).format(value);
    if (host.unit) {
      const converted = host.convertUnit(value, host.unit, host.unitSystem);
      return new Intl.NumberFormat(locale, {
        ...options,
        style: 'unit',
        unit: converted.unit,
        unitDisplay: 'short',
      }).format(converted.value);
    }
    return formatNumber(value, locale, options);
  } catch {
    return String(value);
  }
}

/** Computes needsTallLineHeight for WarDivider. */
export function needsTallLineHeight(host: DividerHost): boolean {
  try {
    const script = new Intl.Locale(host.effectiveLocale).maximize().script;
    return [
      'Arab',
      'Deva',
      'Beng',
      'Taml',
      'Telu',
      'Knda',
      'Mlym',
      'Thai',
      'Khmr',
      'Mymr',
      'Laoo',
      'Tibt',
      'Sinh',
      'Guru',
      'Gujr',
    ].includes(script ?? '');
  } catch {
    return false;
  }
}

/** Computes labelText for WarDivider. */
export function labelText(host: DividerHost): string {
  if (host.date) {
    const date = new Date(host.date);
    if (!Number.isNaN(date.getTime())) {
      const locale = host.effectiveLocale;
      const days = Math.round(
        (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) -
          (() => {
            const now = new Date();
            return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
          })()) /
          86_400_000,
      );
      if (days >= -1 && days <= 1)
        return new Intl.RelativeTimeFormat(locale, {
          numeric: 'auto',
        }).format(days, 'day');
      try {
        return formatDate(date, locale, {
          dateStyle: 'medium',
          ...(host.calendar ? { calendar: host.calendar } : {}),
          ...(host.timeZone ? { timeZone: host.timeZone } : {}),
          ...(host.numberingSystem
            ? { numberingSystem: host.numberingSystem }
            : {}),
        });
      } catch {
        return date.toISOString().slice(0, 10);
      }
    }
  }
  const count =
    host.count === undefined || host.count === ''
      ? NaN
      : Number(normalizeDigits(host.count));
  const base = host.label ?? '';
  if (Number.isFinite(count)) {
    const n = host.formatValue(Math.max(0, count));
    return base ? `${n} ${base}` : n;
  }
  return base;
}

/** Computes labelled for WarDivider. */
export function labelled(host: DividerHost): boolean {
  return (
    host.labelText !== '' ||
    host.hasSlotted ||
    Boolean(host.action) ||
    host.querySelector(':scope > [slot="icon"], :scope > [slot="action"]') !==
      null
  );
}

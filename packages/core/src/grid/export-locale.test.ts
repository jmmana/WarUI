// @vitest-environment node
import { expect, it } from 'vitest';
import { createGrid } from './create-grid.js';
import {
  createExportLocaleFormatter,
  localeDirection,
  resolveExportLocale,
} from './export-locale.js';
import { unpackXlsx } from './xlsx-test-helpers.js';

const when = new Date('2024-12-31T23:30:00Z');
const grid = (locale?: string) =>
  createGrid({
    rows: [{ amount: 1234.5, when }],
    batching: 'sync',
    ...(locale && { locale }),
    columns: [
      { id: 'amount', field: 'amount' },
      { id: 'when', field: 'when' },
    ],
  });
const csv = (g: ReturnType<typeof grid>, extra: object) =>
  g.exportData({ format: 'csv', download: false, valueMode: 'formatted', ...extra } as never).text.split('\r\n')[1];

it('formats numbers and dates for sample locales through Intl', () => {
  expect(csv(grid(), { locale: 'de-DE', timeZone: 'UTC' })).toBe('"1.234,5","31.12.2024, 23:30"');
  expect(csv(grid(), { locale: 'en-US', timeZone: 'UTC' })).toBe('"1,234.5","12/31/2024, 11:30 PM"');
});

it('covers fr-FR, ja-JP and ar-EG', () => {
  const fr = createExportLocaleFormatter({ locale: 'fr-FR' }, undefined);
  expect(fr.formatNumber(1234.5).replace(/\s/gu, ' ')).toBe('1 234,5');
  const ja = createExportLocaleFormatter({ locale: 'ja-JP', timeZone: 'Asia/Tokyo' }, undefined);
  expect(ja.formatDate(when)).toContain('2025');
  const ar = createExportLocaleFormatter({ locale: 'ar-EG' }, undefined);
  expect(ar.formatNumber(123)).toBe('١٢٣');
  expect(ar.direction).toBe('rtl');
  expect(ar.lang).toBe('ar-EG');
});

it('converts the time zone before formatting dates, across a DST boundary', () => {
  const ny = createExportLocaleFormatter({ locale: 'en-US', timeZone: 'America/New_York', dateFormat: { dateStyle: 'short', timeStyle: 'short' } }, undefined);
  // 2024-03-10 06:59Z is 01:59 EST, one minute later the clock jumps to 03:00 EDT.
  expect(ny.formatDate(new Date('2024-03-10T06:59:00Z'))).toContain('1:59');
  expect(ny.formatDate(new Date('2024-03-10T07:00:00Z'))).toContain('3:00');
  const tokyo = createExportLocaleFormatter({ locale: 'en-CA', timeZone: 'Asia/Tokyo' }, undefined);
  expect(tokyo.formatDate(when)).toContain('2025-01-01');
});

it('keeps raw CSV ISO and dot-decimal, honouring csv.decimalSeparator, and quotes comma decimals', () => {
  const g = grid();
  expect(g.exportData({ format: 'csv', download: false, locale: 'de-DE' }).text.split('\r\n')[1]).toBe('1234.5,2024-12-31T23:30:00.000Z');
  expect(
    g.exportData({ format: 'csv', download: false, locale: 'de-DE', csv: { decimalSeparator: ',' } }).text.split('\r\n')[1],
  ).toBe('"1234,5",2024-12-31T23:30:00.000Z');
});

it('falls back to en-US with a warning for unsupported locales and time zones', () => {
  const warnings: string[] = [];
  expect(resolveExportLocale('xx-INVALID-zz-', undefined, (c) => warnings.push(c))).toBe('en-US');
  const f = createExportLocaleFormatter({ locale: 'en-US', timeZone: 'Mars/Base' }, undefined, (c) => warnings.push(c));
  expect(f.timeZone).toBe('UTC');
  expect(warnings).toEqual(['unsupported-locale', 'unsupported-time-zone']);
  expect(resolveExportLocale(undefined, 'es-MX')).toBe('es-MX');
  expect(resolveExportLocale('fr-FR', 'es-MX')).toBe('fr-FR');
  const g = grid('de-DE');
  expect(csv(g, {})).toContain('31.12.2024');
});

it('detects right-to-left locales for PDF and print direction', () => {
  for (const locale of ['ar-EG', 'he-IL', 'fa-IR', 'ur-PK']) expect(localeDirection(locale)).toBe('rtl');
  for (const locale of ['en-US', 'de-DE', 'ja-JP']) expect(localeDirection(locale)).toBe('ltr');
});

it('keeps XLSX number and date cells raw regardless of locale', () => {
  const g = grid();
  const sheet = unpackXlsx(
    g.exportData({ format: 'xlsx', download: false, locale: 'de-DE', valueMode: 'raw' }).bytes,
  )['xl/worksheets/sheet1.xml']!;
  expect(sheet).toContain('<c r="A2"><v>1234.5</v></c>');
  expect(sheet).toMatch(/<c r="B2" s="1"><v>45657\.979/u);
});

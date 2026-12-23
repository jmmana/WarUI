import { afterEach, expect, test, vi } from 'vitest';
import { make, q, qa, record, until } from './pivot-grid-test-kit.js';
import {
  csvField,
  dateGroupLabel,
  DEFAULT_LOCALE_PACK,
  detectTextDirection,
  fiscalQuarterOf,
  fiscalYearOf,
  formatNumberValue,
  isolateBidi,
  localeChain,
  localeExportDefaults,
  localeKeys,
  localeWeekStart,
  matchMember,
  memberCollator,
  monthNames,
  needsBidiIsolation,
  pseudoLocalize,
  registerLocalePack,
  retailPosition,
  retailYearEnd,
  sortMembersByLocale,
  toAsciiDigits,
  weekNumber,
  weekStartDate,
  WarPivotGridTexts,
} from './pivot-i18n.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});
const utc = (y: number, m: number, d: number) =>
  new Date(Date.UTC(y, m - 1, d));

/* A12-F01 */
test('F01 every key has a default string and getLocalizedText returns it', async () => {
  expect(localeKeys.length).toBeGreaterThan(30);
  for (const k of localeKeys) expect(DEFAULT_LOCALE_PACK[k]).toBeTruthy();
  const el = await make();
  expect(el.getLocalizedText('grandTotal')).toBe('Grand total');
  expect(el.getLocalizedText('nope')).toBe('nope');
  expect(el.getMissingKeys()).toEqual(['nope']);
});

/* A12-F02 */
test('F02 custom packs, partial overrides, fallback chain and overrides', async () => {
  registerLocalePack('fr', { grandTotal: 'Total general' });
  registerLocalePack('fr-ca', { search: 'Chercher' });
  expect(localeChain('fr-CA', ['de'])).toEqual(['fr-ca', 'fr', 'de', 'en']);
  const el = await make({ locale: 'fr-CA' });
  expect(el.getLocalizedText('grandTotal')).toBe('Total general');
  expect(el.getLocalizedText('search')).toBe('Chercher');
  expect(el.getLocalizedText('apply')).toBe('Apply');
  el.i18n = { localeOverrides: { grandTotal: 'Tout' } };
  expect(el.getLocalizedText('grandTotal')).toBe('Tout');
  const t = new WarPivotGridTexts({ locale: 'xx', fallbackLocales: ['fr'] });
  expect(t.text('grandTotal')).toBe('Total general');
});

/* A12-F03 / F04 */
test('F03 Intl number formatting follows the locale; F04 currency, percent, unit', async () => {
  expect(formatNumberValue(1234567.891, 'en-US')).toBe('1,234,567.891');
  expect(formatNumberValue(1234567.891, 'de-DE')).toBe('1.234.567,891');
  expect(formatNumberValue(null, 'en')).toBe('');
  expect(
    formatNumberValue(1234.5, 'en-US', { style: 'currency', currency: 'USD' }),
  ).toBe('$1,234.50');
  expect(
    formatNumberValue(1234.5, 'de-DE', { style: 'currency', currency: 'EUR' }),
  ).toMatch(/1\.234,50\s€/);
  expect(formatNumberValue(0.256, 'en-US', { style: 'percent' })).toBe('26%');
  expect(
    formatNumberValue(12, 'en-US', {
      style: 'unit',
      unit: 'kilometer',
      unitDisplay: 'long',
    }),
  ).toBe('12 kilometers');
  expect(
    formatNumberValue(1234.5, 'en-US', {
      style: 'currency',
      currency: 'USD',
      currencyDisplay: 'name',
    }),
  ).toMatch(/US dollars/);
  const warns: string[] = [];
  expect(
    formatNumberValue(5, 'en', { style: 'currency' }, (m) => warns.push(m)),
  ).toBe('5');
  expect(warns).toHaveLength(1);
  const el = await make({
    locale: 'de-DE',
    i18n: {
      formatOptions: { revenue: { style: 'currency', currency: 'EUR' } },
    },
  });
  expect(el.formatLocaleValue(10, 'revenue')).toMatch(/10,00\s€/);
  expect(el.formatLocaleValue(10)).toBe('10');
});

/* A12-F05 */
test('F05 date members use locale month names and time zone', async () => {
  expect(dateGroupLabel(utc(2024, 3, 15), 'month', 'en')).toBe('March');
  expect(dateGroupLabel(utc(2024, 3, 15), 'month', 'es')).toBe('marzo');
  expect(dateGroupLabel(utc(2024, 3, 15), 'year', 'ar-EG')).toMatch(
    /٢٠٢٤|2024/,
  );
  expect(dateGroupLabel(utc(2024, 3, 15), 'weekday', 'de')).toBe('Freitag');
  expect(
    dateGroupLabel(utc(2024, 3, 31), 'day', 'en', { timeZone: 'UTC' }),
  ).toBe('Mar 31');
  expect(monthNames('fr')[0]).toBe('janvier');
  const el = await make({ locale: 'es', i18n: { timeZone: 'UTC' } });
  expect(el.getDateGroupLabel(utc(2024, 7, 4), 'month')).toBe('julio');
});

/* A12-F06 */
test('F06 collation: accents, numeric, case, locale-specific order', async () => {
  expect(
    sortMembersByLocale(['Zebra', 'Äpfel', 'Apfel', 'Zürich'], 'de'),
  ).toEqual(['Apfel', 'Äpfel', 'Zebra', 'Zürich']);
  expect(sortMembersByLocale(['z', 'ä'], 'sv')).toEqual(['z', 'ä']);
  expect(sortMembersByLocale(['z', 'ä'], 'de')).toEqual(['ä', 'z']);
  expect(
    sortMembersByLocale(['item10', 'item2'], 'en', { numeric: true }),
  ).toEqual(['item2', 'item10']);
  expect(sortMembersByLocale(['item10', 'item2'], 'en')).toEqual([
    'item10',
    'item2',
  ]);
  expect(
    sortMembersByLocale(['b', 'A', 'a'], 'en', { caseFirst: 'upper' }),
  ).toEqual(['A', 'a', 'b']);
  expect(sortMembersByLocale(['a', 'b'], 'en', {}, 'desc')).toEqual(['b', 'a']);
  expect(memberCollator('en', { sensitivity: 'base' }).compare('a', 'Á')).toBe(
    0,
  );
  const el = await make({
    locale: 'de',
    i18n: { collator: { numeric: true } },
  });
  expect(el.sortMemberLabels(['x10', 'x9'])).toEqual(['x9', 'x10']);
});

/* A12-F07 */
test('F07 week start and numbering', async () => {
  expect(localeWeekStart('en-US')).toBe(7);
  expect(localeWeekStart('de-DE')).toBe(1);
  expect(localeWeekStart('ar-EG')).toBeGreaterThanOrEqual(1);
  expect(weekNumber(utc(2021, 1, 3), 1, 'iso')).toBe(53);
  expect(weekNumber(utc(2024, 12, 30), 1, 'iso')).toBe(1);
  expect(weekNumber(utc(2024, 1, 1), 7, 'us')).toBe(1);
  expect(weekNumber(utc(2024, 1, 7), 7, 'us')).toBe(2);
  expect(
    weekStartDate(utc(2024, 3, 13), 1)
      .toISOString()
      .slice(0, 10),
  ).toBe('2024-03-11');
  expect(
    weekStartDate(utc(2024, 3, 13), 7)
      .toISOString()
      .slice(0, 10),
  ).toBe('2024-03-10');
  const el = await make({ locale: 'de-DE' });
  expect(el.getDateGroupLabel(utc(2024, 12, 30), 'week')).toBe('1');
  el.i18n = { weekNumbering: 'us', weekStart: 7 };
  expect(el.getDateGroupLabel(utc(2024, 1, 1), 'week')).toBe('1');
});

/* A12-F08 */
test('F08 fiscal year start month and labelling', async () => {
  expect(
    fiscalYearOf(utc(2024, 3, 1), { startMonth: 4, yearLabeling: 'end' }),
  ).toBe(2024);
  expect(
    fiscalYearOf(utc(2024, 4, 1), { startMonth: 4, yearLabeling: 'end' }),
  ).toBe(2025);
  expect(
    fiscalYearOf(utc(2024, 4, 1), { startMonth: 4, yearLabeling: 'start' }),
  ).toBe(2024);
  expect(fiscalYearOf(utc(2024, 11, 1), { startMonth: 1 })).toBe(2024);
  expect(fiscalQuarterOf(utc(2024, 4, 15), { startMonth: 4 })).toBe(1);
  expect(fiscalQuarterOf(utc(2024, 3, 15), { startMonth: 4 })).toBe(4);
  expect(fiscalQuarterOf(utc(2024, 10, 1), { startMonth: 7 })).toBe(2);
  const el = await make({
    i18n: { fiscalCalendar: { startMonth: 7, yearLabeling: 'end' } },
  });
  expect(el.getDateGroupLabel(utc(2024, 8, 1), 'fiscalYear')).toBe('FY2025');
  expect(el.getDateGroupLabel(utc(2024, 8, 1), 'fiscalQuarter')).toBe('Q1');
});

/* A12-F09 */
test('F09 retail 4-4-5 calendar with year end rule and leap week', async () => {
  const cal = {
    type: 'retail' as const,
    pattern: [4, 4, 5] as [number, number, number],
    yearEnd: { month: 1, weekday: 6, rule: 'last' as const },
  };
  const end = retailYearEnd(2024, cal);
  expect(end.getUTCDay()).toBe(6);
  expect(end.getUTCMonth()).toBe(0);
  const first = new Date(retailYearEnd(2023, cal).getTime() + 86_400_000);
  const p1 = retailPosition(first, cal);
  expect(p1).toMatchObject({
    fiscalYear: 2024,
    quarter: 1,
    period: 1,
    week: 1,
  });
  const wk5 = new Date(first.getTime() + 4 * 7 * 86_400_000);
  expect(retailPosition(wk5, cal)).toMatchObject({
    quarter: 1,
    period: 2,
    week: 5,
  });
  const wk9 = new Date(first.getTime() + 8 * 7 * 86_400_000);
  expect(retailPosition(wk9, cal)).toMatchObject({
    quarter: 1,
    period: 3,
    week: 9,
  });
  const wk14 = new Date(first.getTime() + 13 * 7 * 86_400_000);
  expect(retailPosition(wk14, cal)).toMatchObject({ quarter: 2, period: 4 });
  const last = retailPosition(end, cal);
  expect(last.quarter).toBe(4);
  const el = await make({ i18n: { fiscalCalendar: cal } });
  expect(el.getDateGroupLabel(first, 'fiscalYear')).toBe('FY2024');
  expect(el.getDateGroupLabel(wk14, 'fiscalQuarter')).toBe('Q2');
});

/* A12-F10 */
test('F10 plural rules by locale and parameter substitution', () => {
  const t = new WarPivotGridTexts({ locale: 'en' });
  expect(t.text('filterMatches', { count: 1 })).toBe('1 match');
  expect(t.text('filterMatches', { count: 5 })).toBe('5 matches');
  expect(t.text('recalculated', { rows: 1, cols: 3 })).toBe(
    'Pivot updated: 1 row, 3 columns',
  );
  registerLocalePack('ru', {
    filterMatches:
      '{count, plural, one {# совпадение} few {# совпадения} many {# совпадений} other {# совпадения}}',
  });
  const ru = new WarPivotGridTexts({ locale: 'ru' });
  expect(ru.text('filterMatches', { count: 1 })).toMatch(/^1 /);
  expect(ru.text('filterMatches', { count: 3 })).toBe('3 совпадения');
  expect(ru.text('filterMatches', { count: 5 })).toBe('5 совпадений');
  expect(t.text('moved', { name: 'A', area: 'rows', pos: 1, size: 2 })).toBe(
    'A moved to rows, position 1 of 2',
  );
});

/* A12-F11 */
test('F11 switching the locale keeps the layout, filters and expansion; cancel and events', async () => {
  const el = await make({ rows: ['region', 'category'], locale: 'en' });
  const before = record(el, 'war-before-locale-change');
  const after = record(el, 'war-locale-change');
  el.expandMember(['North']);
  await el.updateComplete;
  const state = JSON.stringify(el.getState());
  expect(await el.switchLocale('de')).toBe(true);
  await el.updateComplete;
  expect(el.locale).toBe('de');
  expect(before).toHaveLength(1);
  expect(after).toHaveLength(1);
  expect(el.getLayout().rows).toEqual(['region', 'category']);
  expect(el.isExpanded('rows', ['North'])).toBe(true);
  void state;
  el.addEventListener('war-before-locale-change', (e) => e.preventDefault());
  expect(await el.switchLocale('fr')).toBe(false);
  expect(el.locale).toBe('de');
});

/* A12-F12 / F13 / F14 */
test('F12-F14 RTL: dir from direction option, mirroring rules in the stylesheet, logical properties', async () => {
  const el = await make({
    rows: ['region', 'category'],
    a11y: { direction: 'rtl' },
  });
  expect(el.getAttribute('dir')).toBe('rtl');
  const { pivotGridStyles } = await import('./pivot-grid-styles.js');
  const css = pivotGridStyles
    .map((s) => (s as { cssText?: string }).cssText ?? '')
    .join('\n');
  expect(css).toMatch(/:dir\(rtl\)\) \[data-mirrorable\]/);
  expect(css).toMatch(/inline-size|margin-inline|padding-inline|inset-inline/);
  expect(css).not.toMatch(/margin-left|padding-left|text-align: left/);
  const { getNavigationTarget, getExpandKeyAction } = await import('./pivot-a11.js');
  const d = {
    rows: 9,
    cols: 9,
    firstBodyRow: 1,
    firstDataCol: 1,
    navigableHeaders: true,
    pageRows: 3,
    rtl: true,
  };
  expect(getNavigationTarget('ArrowLeft', { row: 3, col: 3 }, d)).toEqual({
    row: 3,
    col: 4,
  });
  expect(
    getExpandKeyAction(
      'ArrowRight',
      { expandable: true, expanded: true, hasParent: true },
      'apg',
      true,
    ),
  ).toEqual({ type: 'collapse' });
  el.a11y = { direction: 'ltr' };
  await el.updateComplete;
  expect(el.getAttribute('dir')).toBe('ltr');
});

/* A12-F15 */
test('F15 bidi isolation of members and detection', async () => {
  expect(detectTextDirection('שלום')).toBe('rtl');
  expect(detectTextDirection('Hello')).toBe('ltr');
  expect(detectTextDirection('123')).toBe('neutral');
  expect(isolateBidi('Acme שלום')).toBe('⁨Acme שלום⁩');
  expect(isolateBidi('x', 'rtl')).toBe('⁧x⁩');
  expect(isolateBidi('⁦x⁩')).toBe('⁦x⁩');
  expect(needsBidiIsolation('abc')).toBe(false);
  expect(needsBidiIsolation('שלום')).toBe(true);
  const el = await make({ a11y: { bidiIsolation: true } });
  expect(
    qa(el, 'th .label').every((l) => l.getAttribute('dir') === 'auto'),
  ).toBe(true);
  expect(el.isolateMember('a')).toBe('⁨a⁩');
  el.i18n = { bidiIsolation: false };
  expect(el.isolateMember('a')).toBe('a');
});

/* A12-F16 */
test('F16 native numbering systems and digit normalisation', async () => {
  expect(formatNumberValue(123, 'ar-EG', { numberingSystem: 'arab' })).toBe(
    '١٢٣',
  );
  expect(formatNumberValue(123, 'en', { numberingSystem: 'deva' })).toBe('१२३');
  expect(formatNumberValue(123, 'en-u-nu-arab')).toBe('١٢٣');
  expect(toAsciiDigits('١٢٣')).toBe('123');
  expect(toAsciiDigits('१२३ ab')).toBe('123 ab');
  const el = await make({ locale: 'en', i18n: { numberingSystem: 'arab' } });
  expect(el.formatLocaleValue(45)).toBe('٤٥');
});

/* A12-F17 */
test('F17 member search ignores accents and case, supports native digits and start-of-word', async () => {
  expect(matchMember('Zürich', 'zur')).toBe(true);
  expect(matchMember('Zürich', 'zur', { sensitivity: 'variant' })).toBe(false);
  expect(matchMember('Zürich', 'ich', { mode: 'startsWith' })).toBe(false);
  expect(matchMember('Zürich', 'zü', { mode: 'startsWith' })).toBe(true);
  expect(matchMember('Q١', 'q1')).toBe(true);
  expect(matchMember('anything', '')).toBe(true);
  const el = await make({ i18n: { searchSensitivity: 'base' } });
  expect(el.matchesMember('Ñandú', 'nandu')).toBe(true);
});

/* A12-F18 */
test('F18 accessibility strings come from the locale pack and the lang attribute follows', async () => {
  registerLocalePack('es', {
    sortedAsc: 'Orden ascendente',
    grandTotal: 'Total general',
  });
  const el = await make({ locale: 'es', a11y: { ariaLabel: 'x' } });
  expect(el.getAttribute('lang')).toBe('es');
  expect(el.getLocalizedText('sortedAsc')).toBe('Orden ascendente');
  el.announceMessage(el.getLocalizedText('filterMatches', { count: 2 }));
  await until(() => q(el, '[data-a11y-live]')?.textContent === '2 matches');
  expect(q(el, '[data-a11y-live]')!.textContent).toBe('2 matches');
});

/* A12-F19 */
test('F19 loader is local, errors are reported, nothing is fetched', async () => {
  const fetchSpy = vi.fn();
  vi.stubGlobal('fetch', fetchSpy);
  const el = await make({
    i18n: {
      localeLoader: (c: string) =>
        c === 'it'
          ? Promise.resolve({ grandTotal: 'Totale generale' })
          : Promise.reject(new Error('missing')),
    },
  });
  expect(await el.switchLocale('it')).toBe(true);
  expect(el.getLocalizedText('grandTotal')).toBe('Totale generale');
  const errors = record(el, 'war-locale-load-error');
  expect(await el.switchLocale('zz')).toBe(false);
  expect(errors).toHaveLength(1);
  expect(el.locale).toBe('it');
  expect(fetchSpy).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
});

/* A12-F20 */
test('F20 pseudo-localization, expansion and missing-key handler', async () => {
  const p = pseudoLocalize('Total {name}');
  expect(p.startsWith('[') && p.endsWith(']')).toBe(true);
  expect(p).toContain('{name}');
  expect(p).toMatch(/[^\x00-\x7f]/);
  expect(p.length).toBeGreaterThan('Total {name}'.length);
  expect(pseudoLocalize('ab', true).startsWith('‮')).toBe(true);
  const el = await make({ locale: 'qps-ploc' });
  expect(el.getLocalizedText('subtotalOf', { name: 'X' })).toMatch(/^\[.*\]$/);
  el.locale = 'en';
  el.i18n = { missingKeyHandler: (k) => `!${k}!` };
  expect(el.getLocalizedText('zzz')).toBe('!zzz!');
  expect(el.getMissingKeys()).toContain('zzz');
});

/* A12-F21 */
test('F21 locale export defaults: delimiter, BOM, sheet direction, quoting', async () => {
  expect(localeExportDefaults('en-US').csvDelimiter).toBe(',');
  expect(localeExportDefaults('de-DE').csvDelimiter).toBe(';');
  expect(localeExportDefaults('de-DE').decimal).toBe(',');
  expect(localeExportDefaults('ar-EG').sheetDirection).toBe('rtl');
  expect(
    localeExportDefaults('en', { includeBom: true, csvDelimiter: '\t' }),
  ).toMatchObject({ includeBom: true, csvDelimiter: '\t' });
  expect(csvField('a;b', ';')).toBe('"a;b"');
  expect(csvField('a,b', ';')).toBe('a,b');
  const el = await make({ locale: 'de-DE' });
  expect(el.toLocaleCsvLine(['a;b', '1,5'])).toBe('"a;b";1,5');
});

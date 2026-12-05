import { afterEach, expect, test } from 'vitest';
import { WarBackToTop } from './war-back-to-top.js';

async function add(attributes: Record<string, string> = {}): Promise<WarBackToTop> {
  const button = new WarBackToTop();
  for (const [name, value] of Object.entries(attributes)) button.setAttribute(name, value);
  document.body.append(button);
  await button.updateComplete;
  return button;
}

afterEach(() => document.body.replaceChildren());

test('BACK-A07-F01 resolves inherited RTL direction and mirrors arrow movement', async () => {
  const button = await add({ dir: 'rtl', sections: 'h2' });
  expect(button.direction).toBe('rtl');
  expect(button.getAttribute('data-direction')).toBe('rtl');
  expect(button.arrowMove('ArrowLeft')).toBe('next');
  expect(button.arrowMove('ArrowRight')).toBe('previous');
  const region = document.createElement('section');
  region.setAttribute('dir', 'rtl');
  const inherited = new WarBackToTop();
  region.append(inherited);
  document.body.append(region);
  await inherited.updateComplete;
  expect(inherited.direction).toBe('rtl');
});

test('BACK-A07-F02 accepts valid message overrides and falls back for missing keys', async () => {
  const button = await add({ locale: 'de' });
  const rejected = button.setMessages('de', { backToTopTooltip: 'Nach oben' });
  expect(rejected).toEqual({});
  expect(button.formatMessage('backToTopTooltip')).toBe('Nach oben');
  expect(button.formatMessage('backToTopLoading')).toBe('Loading');
  expect(button.setMessages('de', { backToTopLoading: { invalid: true } })).toHaveProperty('backToTopLoading');
});

test('BACK-A07-F03 formats numbers with locale options and safely falls back on invalid locales', async () => {
  const button = await add({ locale: 'de-DE' });
  expect(button.formatNumber(1234.5)).toBe('1.234,5');
  button.locale = 'not a locale';
  await button.updateComplete;
  expect(button.effectiveLocale).toBe('en-US');
  expect(button.formatNumber(1234.5)).toBe('1,234.5');
});

test('BACK-A07-F04 formats fixed dates with calendar and time-zone options', async () => {
  const button = await add({ locale: 'en-GB', 'time-zone': 'UTC' });
  button.dateFormat = { dateStyle: 'full', timeZone: 'UTC' };
  expect(button.formatDate('2026-03-14T23:30:00Z')).toContain('14 March 2026');
  button.timeZone = 'Asia/Tokyo';
  expect(button.formatDate('2026-03-14T23:30:00Z')).toContain('15 March 2026');
  expect(button.formatDate('not a date')).toBe('');
});

test('BACK-A07-F05 isolates mixed-direction text and detects each label direction', async () => {
  const button = await add({ bidi: 'auto' });
  expect(button.directionForLabel('WarUI 2026 — مرحبا')).toBe('ltr');
  expect(button.directionForLabel('مرحبا WarUI')).toBe('rtl');
  expect(button.isolate).toBe(true);
  button.isolate = false;
  await button.updateComplete;
  expect(button.hasAttribute('isolate')).toBe(false);
});

test('BACK-A07-F06 localizes digits without changing input data', async () => {
  const button = await add({ locale: 'en', 'numbering-system': 'arab' });
  expect(button.formatNumber(2026)).toMatch(/[٠-٩]/u);
  expect(button.normalizeInput('٢٠٢٦')).toBe('2026');
});

test('BACK-A07-F07 formats plural templates by locale category', async () => {
  const button = await add({ locale: 'pl' });
  button.messageFormat = {
    type: 'plural', argument: 'count',
    variants: { one: '# item', few: '# items', many: '# items', other: '# items' },
  };
  expect(button.formatMessageTemplate({ count: 1 })).toContain('1 item');
  expect(button.pluralCategory(5)).toBe('many');
  expect(button.formatMessageTemplate({ count: 5 })).toContain('5 items');
});

test('BACK-A07-F08 locale changes keep the instance and emit one change event', async () => {
  const button = await add({ locale: 'en' });
  button.show();
  await button.updateComplete;
  let detail: unknown;
  const listener = (received: Event) => {
    detail = (received as CustomEvent<{ locale: string; previous: string; direction: 'ltr' | 'rtl' }>).detail;
  };
  button.addEventListener('war-locale-change', listener, { once: true });
  button.locale = 'ar';
  await button.updateComplete;
  expect(detail).toMatchObject({ locale: 'ar', direction: 'rtl' });
  expect(button.shown).toBe(true);
});

test('BACK-A07-F09 formats currencies and converts units with localized names', async () => {
  const button = await add({ locale: 'de-DE' });
  button.currency = 'EUR';
  expect(button.formatMeasure(42)).toContain('€');
  button.currency = '';
  button.unit = 'kilometer';
  button.unitSystem = 'imperial';
  expect(button.formatMeasure(42)).toContain('mi');
});

test('BACK-A07-F10 sorts labels using locale rules and shortens at grapheme boundaries', async () => {
  const button = await add({ locale: 'sv' });
  expect(button.sortLabels(['ä', 'z', 'a'])).toEqual(['a', 'z', 'ä']);
  button.abbreviate = true;
  button.maxChars = 8;
  expect(button.formatLabel('International')).toHaveLength(8);
});

test('BACK-A07-F11 pseudo-locale transforms visible text without changing source strings', async () => {
  const button = await add({ 'pseudo-locale': 'expand' });
  expect(button.formatLabel('Back to top').length).toBeGreaterThan('Back to top'.length);
  expect(button.label).toBe('');
});

test('BACK-A07-F12 supports vertical writing and script-aware line height', async () => {
  const button = await add({ 'writing-mode': 'vertical-rl', locale: 'ja-JP' });
  button.lineHeight = 2;
  await button.updateComplete;
  expect(button.writingMode).toBe('vertical-rl');
  expect(button.localizedLineHeight()).toBe(2);
  expect(button.style.getPropertyValue('--war-back-to-top-writing-mode')).toBe('vertical-rl');
  expect(button.style.getPropertyValue('--war-back-to-top-line-height')).toBe('2');
});

import { afterEach, expect, it } from 'vitest';
import { formatPlural, pseudoLocalize } from './numeric-i18n.js';
import { warTestUtils as t } from './numeric-test-utils.js';

afterEach(() => document.body.replaceChildren());

const blur = (f: Parameters<typeof t.input>[0]) =>
  t.input(f).dispatchEvent(new FocusEvent('blur'));

it('NUME-A09-F04 shows and reads dates in a calendar and time zone', async () => {
  const field = await t.mount({
    format: 'date',
    locale: 'en-US',
    dateFormat: 'long',
    timeZone: 'UTC',
    value: Date.UTC(2026, 11, 7),
  });
  expect(t.input(field).value).toBe('December 7, 2026');
  field.locale = 'es-MX';
  await field.updateComplete;
  expect(t.input(field).value).toBe('7 de diciembre de 2026');
  field.calendar = 'japanese';
  field.locale = 'en-US';
  await field.updateComplete;
  expect(t.input(field).value).toContain('Reiwa');
  t.type(field, '2027-01-15');
  blur(field);
  expect(field.value).toBe(Date.UTC(2027, 0, 15));
});

it('NUME-A09-F05 sets text direction and isolation', async () => {
  const field = await t.mount({ bidi: 'ltr', isolate: true, value: 5 });
  expect(t.input(field).getAttribute('dir')).toBe('ltr');
  expect(field.hasAttribute('isolate')).toBe(true);
  field.bidi = 'rtl';
  await field.updateComplete;
  expect(t.input(field).getAttribute('dir')).toBe('rtl');
});

it('NUME-A09-F07 picks the plural form', async () => {
  const template = '{n, plural, =0 {none} one {# item} other {# items}}';
  expect(formatPlural(template, 0, 'en')).toBe('none');
  expect(formatPlural(template, 1, 'en')).toBe('1 item');
  expect(formatPlural(template, 5, 'en')).toBe('5 items');
  const field = await t.mount({
    locale: 'en',
    messageFormat: '{value} - {n, plural, one {# unit} other {# units}}',
    value: 1,
  });
  expect(t.input(field).value).toBe('1 - 1 unit');
});

it('NUME-A09-F10 abbreviates and sorts by locale rules', async () => {
  const field = await t.mount({
    abbreviate: true,
    locale: 'en-US',
    value: 12500,
  });
  expect(t.input(field).value).toBe('12.5K');
  expect(field.sortValues([10, 9, 100, 2])).toEqual([2, 9, 10, 100]);
  field.abbreviate = true;
  expect(field.sortValues([1500000, -5, 900, -50, 12500])).toEqual([
    -50, -5, 900, 12500, 1500000,
  ]);
});

it('NUME-A09-F11 lengthens messages in a pseudo-locale', async () => {
  expect(pseudoLocalize('Clear')).toBe('[Çļéàŕ ~~]');
  const field = await t.mount({
    pseudoLocale: true,
    showSpinners: true,
    value: 1,
  });
  const label = field
    .shadowRoot!.querySelector('button')!
    .getAttribute('aria-label')!;
  expect(label.startsWith('[')).toBe(true);
});

it('NUME-A09-F12 supports vertical writing and line height', async () => {
  const field = await t.mount({
    writingMode: 'vertical-rl',
    lineHeight: 2,
    value: 1,
  });
  const style = t.input(field).style;
  expect(style.writingMode).toBe('vertical-rl');
  expect(style.lineHeight).toBe('2');
});

it('rejects repeated separators that are not digit grouping', async () => {
  const field = await t.mount({ locale: 'de-DE' });
  expect(field.parse('1234,52500,75')).toBeNull();
  expect(field.parse('1,2,3')).toBeNull();
  expect(field.parse('1.234.567')).toBe(1234567);
  expect(field.parse('12.34.567')).toBe(1234567);
});

it('keeps the whole text selected when tabbing into a formatted field', async () => {
  const field = await t.mount({ locale: 'de-DE', value: 1234.5 });
  const input = t.input(field);
  input.select();
  input.dispatchEvent(new FocusEvent('focus'));
  await field.updateComplete;
  await new Promise((done) => setTimeout(done, 5));
  expect([input.selectionStart, input.selectionEnd]).toEqual([
    0,
    input.value.length,
  ]);
});

import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { add, part } from './backdrop-test-utils.js';
import {
  abbreviateBackdropLabel,
  formatBackdropDate,
  formatBackdropNumber,
  formatBackdropQuantity,
  formatIcuPlural,
  isolateBidi,
  normalizeDigits,
  sortBackdropLabels,
  toBackdropPseudoLocale,
  truncateBackdropMiddle,
  validateIcuPlural,
} from './backdrop-i18n.js';
// Spanish is an explicit import: the backdrop texts in `es`.
import './locales/es.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});
const settle = async (ms = 300): Promise<void> => {
  await vi.advanceTimersByTimeAsync(ms);
};

test('BACKD-A07-F01 direction sets dir, logical parts mirror with the page', async () => {
  const el = await add({
    open: '',
    direction: 'rtl',
    'close-button': 'top-end',
    edge: 'end',
  });
  expect(el.getAttribute('dir')).toBe('rtl');
  expect(part(el, 'close').className).toContain('top-end');
  document.documentElement.setAttribute('dir', 'rtl');
  const auto = await add({ open: '' });
  expect(auto.hasAttribute('dir')).toBe(false);
  document.documentElement.removeAttribute('dir');
});

test('BACKD-A07-F02 built-in text comes from the catalog and a message map replaces it', async () => {
  const el = await add({ open: '', loading: '', timeout: '100' });
  await settle(500);
  await el.updateComplete;
  expect(part(el, 'error').textContent).toContain('Something went wrong');
  expect(part(el, 'retry').textContent?.trim()).toBe('Retry');
  el.messages = { backdropRetry: 'Try again', backdropError: 'Oops' };
  await el.updateComplete;
  expect(part(el, 'retry').textContent?.trim()).toBe('Try again');
  expect(part(el, 'error').textContent).toContain('Oops');
  const own = await add({
    open: '',
    loading: '',
    timeout: '100',
    'error-message': 'Custom',
  });
  await settle(500);
  await own.updateComplete;
  expect(part(own, 'error').textContent).toContain('Custom');
});

test('BACKD-A07-F03/F06 numbers follow the locale, compact notation and numbering system', async () => {
  expect(formatBackdropNumber(1234567.5, { locale: 'de' })).toBe('1.234.567,5');
  expect(formatBackdropNumber(1500, { locale: 'en', compact: true })).toBe(
    '1.5K',
  );
  expect(formatBackdropNumber(45, { locale: 'en', percent: true })).toBe('45%');
  expect(
    formatBackdropNumber(12, { locale: 'en', numberingSystem: 'arab' }),
  ).toBe('١٢');
  expect(formatBackdropNumber(Number.NaN, { locale: 'en' })).toBe('');
  expect(normalizeDigits('٣٤ ४५ 67 １２')).toBe('34 45 67 12');
  const el = await add({
    open: '',
    loading: '',
    progress: '45',
    lang: 'de',
    'numbering-system': 'arab',
  });
  await settle();
  expect(part(el, 'progress').textContent).toContain('٤٥');
});

test('BACKD-A07-F04 dates are absolute with calendar and zone or relative', () => {
  const when = Date.UTC(2026, 0, 5, 12, 0, 0);
  const abs = formatBackdropDate(when, { locale: 'en', timeZone: 'UTC' });
  expect(abs).toContain('2026');
  const buddhist = formatBackdropDate(when, {
    locale: 'en',
    calendar: 'buddhist',
    timeZone: 'UTC',
  });
  expect(buddhist).toContain('2569');
  expect(
    formatBackdropDate(when + 120_000, {
      locale: 'en',
      relative: true,
      now: when,
    }),
  ).toBe('in 2 minutes');
  expect(formatBackdropDate('not a date', { locale: 'en' })).toBeUndefined();
});

test('BACKD-A07-F05 mixed text is isolated and truncated in the middle without altering it', async () => {
  expect(isolateBidi('abc')).toBe('⁨abc⁩');
  expect(truncateBackdropMiddle('abcdefghij', 6)).toBe('abc…ij');
  expect(truncateBackdropMiddle('short', 10)).toBe('short');
  expect(abbreviateBackdropLabel('abcdefghij', 5)).toBe('abcd…');
  const el = await add({
    open: '',
    loading: '',
    message: 'Hello',
    steps: 'Upload everything,Save',
    'max-label': '8',
  });
  await settle();
  expect(part(el, 'message').querySelector('bdi')?.textContent).toBe('Hello');
  const first = el.shadowRoot!.querySelector('[part=steps] li')!;
  expect(first.getAttribute('title')).toBe('Upload everything');
  expect(first.textContent?.trim()).toContain('…');
});

test('BACKD-A07-F07 plural templates pick the category and are validated', () => {
  const tpl =
    '{count, plural, =0 {nothing} one {# request} other {# requests}}';
  expect(formatIcuPlural(tpl, { count: 0 }, 'en')).toBe('nothing');
  expect(formatIcuPlural(tpl, { count: 1 }, 'en')).toBe('1 request');
  expect(formatIcuPlural(tpl, { count: 3 }, 'en')).toBe('3 requests');
  const ru =
    '{n, plural, one {# файл} few {# файла} many {# файлов} other {# файла}}';
  expect(formatIcuPlural(ru, { n: 2 }, 'ru')).toBe('2 файла');
  expect(formatIcuPlural(ru, { n: 5 }, 'ru')).toBe('5 файлов');
  expect(validateIcuPlural(tpl)).toEqual([]);
  expect(validateIcuPlural('{n, plural, one {x}}')).toContain(
    '"n" has no other branch',
  );
  expect(validateIcuPlural('{n, plural, other {x}')).toContain(
    'unbalanced braces',
  );
});

test('BACKD-A07-F07 the pending count reads with the right plural', async () => {
  const el = await add({ 'show-count': '', loading: '' });
  el.beginLoading();
  await settle();
  await el.updateComplete;
  expect(part(el, 'pending').textContent).toBe('1 request');
  el.beginLoading();
  await el.updateComplete;
  expect(part(el, 'pending').textContent).toBe('2 requests');
  el.setLocale('es');
  vi.useRealTimers();
  await new Promise((r) => setTimeout(r, 80));
  await el.updateComplete;
  expect(part(el, 'pending').textContent).toBe('2 solicitudes');
});

test('BACKD-A07-F08 switching locale keeps the state and focus', async () => {
  const el = await add({
    open: '',
    loading: '',
    message: 'Saving',
    'close-button': 'top-end',
    progress: '10',
  });
  await settle();
  const close = part(el, 'close');
  close.focus();
  el.setLocale('ar', 'rtl');
  await el.updateComplete;
  expect(el.getAttribute('lang')).toBe('ar');
  expect(el.getAttribute('dir')).toBe('rtl');
  expect(el.state).toBe('open');
  expect(part(el, 'close')).toBe(close);
  expect(close.getAttribute('aria-label')).not.toBe('');
});

test('BACKD-A07-F09 currency and unit amounts follow the locale, with conversion', async () => {
  expect(formatBackdropQuantity(12.5, { locale: 'en', currency: 'USD' })).toBe(
    '$12.50',
  );
  expect(
    formatBackdropQuantity(12.5, { locale: 'de', currency: 'EUR' }),
  ).toContain('12,50');
  expect(
    formatBackdropQuantity(10, {
      locale: 'en',
      unit: 'kilometer',
      unitSystem: 'imperial',
    }),
  ).toContain('mi');
  expect(formatBackdropQuantity(10, { locale: 'en', unit: 'nonsense' })).toBe(
    '10',
  );
  const el = await add({ open: '', amount: '5', currency: 'EUR', lang: 'de' });
  await settle();
  expect(part(el, 'amount').textContent).toContain('5,00');
});

test('BACKD-A07-F10 labels sort by locale rules', () => {
  expect(
    sortBackdropLabels(['Zebra', 'apple', 'Äpfel', 'banana'], (x) => x, 'de'),
  ).toEqual(['Äpfel', 'apple', 'banana', 'Zebra']);
  expect(sortBackdropLabels(['item 10', 'item 2'], (x) => x, 'en')).toEqual([
    'item 2',
    'item 10',
  ]);
});

test('BACKD-A07-F11 pseudo-locale lengthens text and marks missing keys', async () => {
  expect(toBackdropPseudoLocale('Save')).toBe('[Şȧṽḗ !!]');
  const el = await add({
    open: '',
    loading: '',
    pseudo: '',
    'close-button': 'top-end',
    modal: '',
  });
  await settle();
  expect(part(el, 'close').getAttribute('aria-label')).toMatch(/^\[.+!+\]$/);
  el.messages = { backdropClose: 'Close' };
  await el.updateComplete;
});

test('BACKD-A07-F12 writing-mode reflects for vertical scripts', async () => {
  const el = await add({ open: '', 'writing-mode': 'vertical-rl' });
  expect(el.getAttribute('writing-mode')).toBe('vertical-rl');
  const plain = await add({ open: '' });
  expect(plain.getAttribute('writing-mode')).toBe('horizontal-tb');
});

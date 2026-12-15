import { expect, test, vi } from 'vitest';
import { Messages, formatMessage, validateMessage } from './catalog.js';
import { english } from './english.js';
import {
  formatCurrency,
  formatCount,
  formatDate,
  formatNumber,
  formatPercent,
  formatRelativeTime,
  formatTime,
  numberFormatter,
} from './formatters.js';
import { normalizeDigits } from './digits.js';
import { detectDirection, resolveDirection, resolveLocale } from './locale.js';
import { en as collapseEnglish } from './messages/collapse.js';
import { registerMessages } from './registry.js';

// Spanish is an explicit import now; these tests load the whole Spanish catalog.
const spanish = async () => (await import('./es.js')).spanish;

test('resolves and canonicalizes the first valid language and direction', () => {
  expect(resolveLocale('not_a_locale', 'es-co', ['en-US'])).toBe('es-CO');
  expect(resolveLocale(null, null, ['ar-eg'])).toBe('ar-EG');
  expect(resolveLocale()).toBe('en');
  expect(resolveDirection('ar-EG')).toBe('rtl');
  expect(resolveDirection('ar-EG', 'ltr', 'rtl')).toBe('ltr');
  expect(resolveDirection('en', 'auto', 'rtl')).toBe('ltr');
});

test('loads a Spanish catalog lazily and applies plural rules', async () => {
  const messages = new Messages({ es: spanish });
  expect(messages.format('close', 'es-CO')).toBe('Close');
  await messages.load('es-CO');
  expect(messages.format('close', 'es-CO')).toBe('Cerrar');
  expect(messages.format('selected', 'es-CO', { count: 1 })).toBe(
    '1 elemento seleccionado',
  );
  expect(messages.format('selected', 'es-CO', { count: 2 })).toBe(
    '2 elementos seleccionados',
  );
});

test('deduplicates locale loads and renders select with nested exact plural choices', async () => {
  const loader = vi.fn(() =>
    Promise.resolve({
      state: {
        type: 'select',
        argument: 'state',
        variants: {
          active: {
            type: 'plural',
            argument: 'count',
            variants: {
              '=0': 'None',
              one: '# active for {name}',
              other: '# active',
            },
          },
          other: 'Inactive',
        },
      },
    } as const),
  );
  const messages = new Messages({ es: loader });
  expect(loader).not.toHaveBeenCalled();
  await Promise.all([messages.load('es-ES'), messages.load('es-MX')]);
  expect(loader).toHaveBeenCalledOnce();
  expect(messages.format('state', 'es-ES', { state: 'active', count: 0 })).toBe(
    'None',
  );
  expect(
    messages.format('state', 'es-ES', {
      state: 'active',
      count: 1,
      name: 'Ada',
    }),
  ).toBe('1 active for Ada');
  expect(messages.format('state', 'es-ES', { state: 'unknown' })).toBe(
    'Inactive',
  );
});

test('falls back to English and warns in development when a key is missing', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  try {
    const messages = new Messages(
      { es: () => Promise.resolve({ close: 'Cerrar' }) },
      true,
    );
    await messages.load('es');
    expect(messages.format('loading', 'es')).toBe('Loading');
    expect(messages.format('invalid-key', 'es')).toBe('invalid-key');
    expect(warn).toHaveBeenCalledTimes(2);
  } finally {
    warn.mockRestore();
  }
});

test('reuses formatters for equivalent options and delegates formats to Intl', () => {
  const options = { minimumFractionDigits: 1, maximumFractionDigits: 2 };
  expect(numberFormatter('en-US', options)).toBe(
    numberFormatter('en-US', {
      maximumFractionDigits: 2,
      minimumFractionDigits: 1,
    }),
  );
  expect(numberFormatter('en-US', options)).not.toBe(
    numberFormatter('es', options),
  );
  expect(formatNumber(1234.5, 'en-US')).toBe('1,234.5');
  expect(formatCurrency(1234.5, 'USD', 'en-US')).toBe('$1,234.50');
  expect(formatPercent(0.25, 'en-US')).toBe('25%');
  expect(formatDate(0, 'en-US', { dateStyle: 'medium', timeZone: 'UTC' })).toBe(
    'Jan 1, 1970',
  );
  expect(formatTime(0, 'en-GB', { timeStyle: 'short', timeZone: 'UTC' })).toBe(
    '00:00',
  );
  expect(formatRelativeTime(-1, 'day', 'en-US', { numeric: 'auto' })).toBe(
    'yesterday',
  );
});

test.each([
  [0, 99, 'en', '0'],
  [99, 99, 'en', '99'],
  [100, 99, 'en', '99+'],
  [1234, undefined, 'en', '1,234'],
  [1234, undefined, 'es', '1234'],
  [Number.NaN, 99, 'en', '0'],
  [-5, 99, 'en', '0'],
  [Number.POSITIVE_INFINITY, 99, 'en', '0'],
  [7.9, 99, 'en', '7'],
  [500, 0, 'en', '500'],
  [500, Number.NaN, 'en', '500'],
])('formatCount(%s, %s, %s) is %s', (value, max, locale, expected) => {
  expect(formatCount(value, max, locale)).toBe(expected);
});

test('formatCount supports compact notation and localized digits', () => {
  expect(formatCount(1200, undefined, 'en', { compact: true })).toBe('1.2K');
  expect(formatCount(1200, undefined, 'es', { compact: true })).toMatch(
    /^1,2\s?mil$/,
  );
  expect(formatCount(5000, 999, 'en', { compact: true })).toBe('999+');
  expect(formatCount(42, 99, 'en', { compact: true })).toBe('42');
});

test('registers overrides with plurals, validates templates and falls back', () => {
  const messages = new Messages();
  const rejected = messages.register('pl', {
    remove: 'Usuń',
    items: {
      type: 'plural',
      argument: 'count',
      variants: {
        one: '# element',
        few: '# elementy',
        many: '# elementów',
        other: '# elementu',
      },
    },
    broken: { type: 'plural', argument: 'count', variants: { one: 'x' } },
    unbalanced: 'Hello {name',
  });
  expect(Object.keys(rejected).sort()).toEqual(['broken', 'unbalanced']);
  expect(messages.format('remove', 'pl')).toBe('Usuń');
  expect(messages.format('items', 'pl', { count: 1 })).toBe('1 element');
  expect(messages.format('items', 'pl', { count: 5 })).toBe('5 elementów');
  expect(messages.format('items', 'pl', { count: 22 })).toBe('22 elementy');
  expect(messages.format('loading', 'pl')).toBe('Loading');
  expect(messages.format('broken', 'pl')).toBe('broken');
  expect(messages.format('remove', 'en')).toBe('Remove');
});

test('validateMessage reports unknown categories, missing other and bad types', () => {
  expect(validateMessage(english.items)).toEqual([]);
  expect(validateMessage(7)).toHaveLength(1);
  expect(
    validateMessage({ type: 'plural', argument: 'n', variants: { few: 'a' } }),
  ).toEqual(['Missing "other" variant']);
  expect(
    validateMessage({
      type: 'plural',
      argument: 'n',
      variants: { several: 'a', other: 'b' },
    }),
  ).toEqual(['Unknown plural category "several"']);
  expect(formatMessage(english.items, 'en', { count: -1 })).toBe('-1 item');
  expect(formatMessage(english.items, 'en', { count: 0 })).toBe('0 items');
});

test('detects direction per text and normalises native digits', () => {
  expect(detectDirection('مرحبا Acme')).toBe('rtl');
  expect(detectDirection('Acme مرحبا')).toBe('ltr');
  expect(detectDirection('123 (שלום)')).toBe('rtl');
  expect(detectDirection('123 !?')).toBeUndefined();
  expect(normalizeDigits('٠١٢٣٤٥٦٧٨٩')).toBe('0123456789');
  expect(normalizeDigits('१२३ and ۴۵ and １２')).toBe('123 and 45 and 12');
  expect(normalizeDigits('abc 7')).toBe('abc 7');
});

test('base messages cover loading, remove and the overflow count in en and es', async () => {
  const messages = new Messages({ es: spanish });
  await messages.load('es');
  expect(messages.format('loading', 'en')).toBe('Loading');
  expect(messages.format('remove', 'en')).toBe('Remove');
  expect(messages.format('more', 'en', { n: formatCount(3, 99, 'en') })).toBe(
    '+3 more',
  );
  expect(messages.format('loading', 'es')).toBe('Cargando');
  expect(messages.format('remove', 'es')).toBe('Quitar');
  expect(messages.format('more', 'es', { n: formatCount(120, 99, 'es') })).toBe(
    '+99+ más',
  );
});

test('COLL-A07-F11 reports whether a language has its own text', async () => {
  registerMessages('collapse', 'en', collapseEnglish);
  const messages = new Messages({ es: spanish });
  expect(messages.has('collapseDetails', 'en')).toBe(true);
  expect(messages.has('collapseDetails', 'es')).toBe(false);
  await messages.load('es');
  expect(messages.has('collapseDetails', 'es')).toBe(true);
  expect(messages.has('collapseDetails', 'fr')).toBe(false);
  messages.register('fr', { collapseDetails: 'Détails' });
  expect(messages.has('collapseDetails', 'fr')).toBe(true);
});

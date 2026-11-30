import { expect, test, vi } from 'vitest';
import { Messages } from './catalog.js';
import {
  formatCurrency,
  formatDate,
  formatNumber,
  formatPercent,
  formatRelativeTime,
  formatTime,
  numberFormatter,
} from './formatters.js';
import { resolveDirection, resolveLocale } from './locale.js';

test('resolves and canonicalizes the first valid language and direction', () => {
  expect(resolveLocale('not_a_locale', 'es-co', ['en-US'])).toBe('es-CO');
  expect(resolveLocale(null, null, ['ar-eg'])).toBe('ar-EG');
  expect(resolveLocale()).toBe('en');
  expect(resolveDirection('ar-EG')).toBe('rtl');
  expect(resolveDirection('ar-EG', 'ltr', 'rtl')).toBe('ltr');
  expect(resolveDirection('en', 'auto', 'rtl')).toBe('ltr');
});

test('loads a Spanish catalog lazily and applies plural rules', async () => {
  const messages = new Messages();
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

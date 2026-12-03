import { expect, it } from 'vitest';
import { numberFormatter } from '../i18n/formatters.js';
import { GridConfigError } from './create-grid.js';
import { createNumberFormatting } from './number-format.js';

const make = (extra = {}) =>
  createNumberFormatting({
    columns: [
      { id: 'a' },
      { id: 'b', locale: 'de-DE' },
      { id: 'c', numberFormat: { notation: 'compact' } },
      { id: 'p', numberFormat: { style: 'percent' } },
    ],
    ...extra,
  });

it('formats with Intl per locale and column override wins', () => {
  const f = make({ locale: 'hi-IN' });
  expect(f.getDisplay('a', 1234567.89).text).toBe(
    new Intl.NumberFormat('hi-IN').format(1234567.89),
  );
  expect(f.getDisplay('b', 1234.5).text).toBe('1.234,5');
  expect(f.getLocale('b')).toBe('de-DE');
  f.setLocale('en-US');
  expect(f.getDisplay('a', 1234.5).text).toBe('1,234.5');
  expect(f.getDisplay('b', 1234.5).text).toBe('1.234,5');
  f.setColumnLocale('b', undefined);
  expect(f.getDisplay('b', 1234.5).text).toBe('1,234.5');
  expect(f.getDisplay('p', 0.25).text).toBe(
    new Intl.NumberFormat('en-US', { style: 'percent' }).format(0.25),
  );
});

it('uses a cached formatter per option set', () => {
  expect(numberFormatter('en-US', { useGrouping: false })).toBe(
    numberFormatter('en-US', { useGrouping: false }),
  );
});

it('describes compact values in full and aligns to the end', () => {
  const f = make();
  const d = f.getDisplay('c', 1200000);
  expect(d.text).toBe(
    new Intl.NumberFormat('en-US', { notation: 'compact' }).format(1200000),
  );
  expect(d.description).toBe('1,200,000');
  expect(f.getAlign()).toBe('end');
  const el = document.createElement('td');
  f.renderCell('c', el, 1200000);
  expect(el.getAttribute('aria-label')).toBe(d.text);
  expect(el.getAttribute('aria-description')).toBe('1,200,000');
  expect(el.style.textAlign).toBe('end');
  f.renderCell('a', el, 5);
  expect(el.hasAttribute('aria-description')).toBe(false);
});

it('renders placeholders for null, NaN and Infinity', () => {
  const f = make({ nullAs: 'n/a', nanText: 'nan', infinityText: 'inf' });
  expect(f.getDisplay('a', null)).toMatchObject({
    kind: 'empty',
    text: 'n/a',
    label: 'empty',
  });
  expect(f.getDisplay('a', undefined).text).toBe('n/a');
  expect(f.getDisplay('a', NaN).text).toBe('nan');
  expect(f.getDisplay('a', Infinity).text).toBe('inf');
  expect(f.getDisplay('a', -Infinity).text).toBe('-inf');
  expect(f.getDisplay('a', 'abc').kind).toBe('invalid');
});

it('handles BigInt, huge values and negative zero', () => {
  const f = make();
  expect(f.getDisplay('a', 12345678901234567890n).text).toBe(
    '12,345,678,901,234,567,890',
  );
  expect(f.getDisplay('a', '12345678901234567890').text).toBe(
    '12,345,678,901,234,567,890',
  );
  expect(f.getDisplay('a', -0).text).toBe(
    new Intl.NumberFormat('en-US').format(-0),
  );
});

it('sorts raw values independent of formatting', () => {
  const f = make({ locale: 'de-DE' });
  const values = [10, null, 9, 100, 2n];
  expect(f.sort(values, (v) => v)).toEqual([2n, 9, 10, 100, null]);
  expect(f.sort(values, (v) => v, 'desc')).toEqual([100, 10, 9, 2n, null]);
  f.setNumberFormat('a', { notation: 'compact' });
  expect(f.sort(values, (v) => v)).toEqual([2n, 9, 10, 100, null]);
});

it('validates input', () => {
  expect(() => make({ locale: 'not a tag!' })).toThrow(GridConfigError);
  const f = make();
  expect(() => f.getDisplay('zz', 1)).toThrow(GridConfigError);
  expect(() => f.setColumnLocale('a', '###')).toThrow(GridConfigError);
  expect(() => f.setNumberFormat('a', { style: 'currency' })).toThrow(
    GridConfigError,
  );
});

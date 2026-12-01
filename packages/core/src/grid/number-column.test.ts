import { expect, it } from 'vitest';
import { GridConfigError } from './create-grid.js';
import { createNumberColumn } from './number-column.js';

it('right-aligns cells and header by default', () => {
  const c = createNumberColumn();
  expect(c.getAlign()).toBe('right');
  expect(c.getHeaderAlign()).toBe('right');
  expect(c.getCellStyle()).toEqual({ textAlign: 'right' });
  expect(createNumberColumn({ align: 'left' }).getHeaderAlign()).toBe('left');
});

it('matches Intl.NumberFormat across 4 locales and options', () => {
  const opts = { minimumFractionDigits: 2, maximumFractionDigits: 2 };
  for (const locale of ['en-US', 'de-DE', 'fr-FR', 'ja-JP']) {
    const c = createNumberColumn({ locale, numberFormat: opts });
    expect(c.getDisplay(1234567.891).text).toBe(
      new Intl.NumberFormat(locale, opts).format(1234567.891),
    );
    const compact = createNumberColumn({
      locale,
      numberFormat: { notation: 'compact' },
    });
    expect(compact.getDisplay(1200000).text).toBe(
      new Intl.NumberFormat(locale, { notation: 'compact' }).format(1200000),
    );
  }
  const pct = createNumberColumn({
    locale: 'de-DE',
    numberFormat: { style: 'percent' },
  });
  expect(pct.getDisplay(0.125).text).toBe(
    new Intl.NumberFormat('de-DE', { style: 'percent' }).format(0.125),
  );
  const c = createNumberColumn({ locale: 'en-US' });
  c.setLocale('de-DE');
  expect(c.getDisplay(1234.5).text).toBe('1.234,5');
  c.setNumberFormat({ useGrouping: false });
  expect(c.getDisplay(1234.5).text).toBe('1234,5');
});

it('applies negative styles with a non-color indicator', () => {
  const minus = createNumberColumn({ locale: 'en-US' });
  expect(minus.getDisplay(-5).text).toBe('-5');
  const paren = createNumberColumn({
    locale: 'en-US',
    negativeStyle: 'parentheses',
  });
  expect(paren.getDisplay(-1500).text).toBe('(1,500)');
  expect(paren.getDisplay(-5n).text).toBe('(5)');
  const red = createNumberColumn({ locale: 'en-US', negativeStyle: 'red' });
  const el = document.createElement('td');
  red.renderCell(el, -3);
  expect(el.textContent).toBe('-3');
  expect(el.style.color).toContain('--war-grid-negative');
  expect(el.dataset.negative).toBe('true');
  red.renderCell(el, 3);
  expect(el.style.color).toBe('');
  paren.setNegativeStyle('minus');
  expect(paren.getDisplay(-2).text).toBe('-2');
  expect(() => paren.setNegativeStyle('x' as never)).toThrow(GridConfigError);
});

it('renders NaN, Infinity and empty values without throwing', () => {
  const c = createNumberColumn({ nanText: 'n/a', infinityText: 'inf' });
  expect(c.getDisplay(NaN)).toMatchObject({ kind: 'nan', text: 'n/a' });
  expect(c.getDisplay(Infinity).text).toBe('inf');
  expect(c.getDisplay(-Infinity).text).toBe('-inf');
  expect(c.getDisplay(null)).toMatchObject({ kind: 'empty', label: 'empty' });
  expect(createNumberColumn({ nullAs: '-' }).getDisplay(undefined).text).toBe(
    '-',
  );
  expect(c.getDisplay('abc')).toMatchObject({ kind: 'invalid', text: 'abc' });
});

it('handles BigInt, numeric strings, -0 and huge values', () => {
  const c = createNumberColumn({ locale: 'en-US' });
  expect(c.getDisplay(12345678901234567890n).text).toBe(
    '12,345,678,901,234,567,890',
  );
  expect(c.getDisplay('12345678901234567890').text).toBe(
    '12,345,678,901,234,567,890',
  );
  expect(c.getDisplay('1234.5').text).toBe('1,234.5');
  expect(c.getDisplay(-0).text).toBe(new Intl.NumberFormat('en-US').format(-0));
  expect(c.getDisplay(-0).negative).toBe(false);
  expect(c.getDisplay(1e300).kind).toBe('number');
});

it('sorts raw numeric values with empties last in both directions', () => {
  const c = createNumberColumn({ locale: 'de-DE' });
  const values = [10, null, 9, '100', 2n, NaN, -1];
  expect(c.sort(values, (v) => v)).toEqual([-1, 2n, 9, 10, '100', null, NaN]);
  expect(c.sort(values, (v) => v, 'desc')).toEqual([
    '100',
    10,
    9,
    2n,
    -1,
    null,
    NaN,
  ]);
  expect(c.compare(9, 10)).toBeLessThan(0);
});

it('validates options', () => {
  expect(() => createNumberColumn({ type: 'text' as never })).toThrow(
    GridConfigError,
  );
  expect(() => createNumberColumn({ align: 'x' as never })).toThrow(
    GridConfigError,
  );
  expect(() =>
    createNumberColumn({ numberFormat: { style: 'currency' } }),
  ).toThrow(GridConfigError);
  expect(() => createNumberColumn().setLocale('not a locale!')).toThrow(
    GridConfigError,
  );
});

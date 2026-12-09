import { expect, it, vi } from 'vitest';
import { GridConfigError } from './create-grid.js';
import {
  createCurrencyColumn,
  getMinorUnitDigits,
  minorToDecimal,
} from './currency-column.js';

const perRow = (extra = {}) =>
  createCurrencyColumn({ currencyField: 'ccy', ...extra });

it('defaults fraction digits to ISO 4217 minor units', () => {
  const c = perRow();
  expect(c.getDisplay(1234.5, { ccy: 'EUR' }).text).toBe('€1,234.50');
  expect(c.getDisplay(125000, { ccy: 'JPY' }).text).toBe('¥125,000');
  expect(c.getDisplay(12.345, { ccy: 'KWD' }).text).toContain('12.345');
  expect(getMinorUnitDigits('KWD')).toBe(3);
  expect(getMinorUnitDigits('JPY')).toBe(0);
  expect(getMinorUnitDigits('nope')).toBeUndefined();
});

it('supports a fixed currency, lowercase codes and per-row codes', () => {
  expect(createCurrencyColumn({ currency: 'usd' }).getDisplay(5).text).toBe(
    '$5.00',
  );
  expect(perRow().getDisplay(5, { ccy: 'eur' }).currency).toBe('EUR');
  expect(
    createCurrencyColumn({ currency: 'USD', currencyField: 'ccy' }).getDisplay(
      1,
      { ccy: 'EUR' },
    ).currency,
  ).toBe('USD');
});

it('renders the raw number with a warning icon for invalid or missing codes', () => {
  const warn = vi.fn();
  const c = perRow({ onWarning: warn });
  expect(c.getDisplay(7, { ccy: 'ZZZ1' })).toMatchObject({
    kind: 'raw',
    text: '7',
    icon: '\u26a0',
  });
  expect(c.getDisplay(7, {})).toMatchObject({ kind: 'raw', icon: '\u26a0' });
  expect(warn).toHaveBeenCalledTimes(2);
  expect(c.getDisplay(null, {}).kind).toBe('empty');
});

it('formats accounting negatives and uses the name form as label', () => {
  const c = perRow({ currencySign: 'accounting' });
  expect(c.getDisplay(-45, { ccy: 'EUR' }).text).toBe('(€45.00)');
  expect(perRow().getDisplay(12, { ccy: 'EUR' }).label).toBe('12.00 euros');
  expect(
    perRow({ currencyDisplay: 'code' }).getDisplay(1, { ccy: 'USD' }).text,
  ).toContain('USD');
});

it('converts minor units to decimals without float drift', () => {
  expect(minorToDecimal(5, 2)).toBe('0.05');
  expect(minorToDecimal(-5, 2)).toBe('-0.05');
  expect(minorToDecimal(0, 2)).toBe('0.00');
  expect(minorToDecimal(123450, 2)).toBe('1234.50');
  expect(minorToDecimal(12345, 3)).toBe('12.345');
  expect(minorToDecimal(500, 0)).toBe('500');
  expect(minorToDecimal('9007199254740993', 2)).toBe('90071992547409.93');
  expect(minorToDecimal(BigInt('10'), 2)).toBe('0.10');
  expect(minorToDecimal(2.5, 0)).toBe('3');
  expect(minorToDecimal('1.5', 2)).toBeUndefined();
  expect(minorToDecimal(Infinity, 2)).toBeUndefined();
});

it('displays minor-unit storage using each currency exponent', () => {
  const c = perRow({ minorUnits: true });
  expect(c.getDisplay(123450, { ccy: 'EUR' }).text).toBe('€1,234.50');
  expect(c.getDisplay(500, { ccy: 'JPY' }).text).toBe('¥500');
  expect(c.getDisplay(12345, { ccy: 'KWD' }).text).toContain('12.345');
  expect(c.getDisplay('abc', { ccy: 'EUR' }).kind).toBe('invalid');
});

it('sorts by raw amount without converting currencies', () => {
  const c = perRow();
  const values = [125000, 5, null, 99];
  expect([...values].sort((a, b) => c.compare(a, b))).toEqual([
    5,
    99,
    125000,
    null,
  ]);
});

it('validates options and renders a cell', () => {
  expect(() => createCurrencyColumn({ currencyDisplay: 'x' as never })).toThrow(
    GridConfigError,
  );
  expect(() => createCurrencyColumn({ locale: 'not a locale!' })).toThrow(
    GridConfigError,
  );
  const el = document.createElement('td');
  perRow().renderCell(el, 3, { ccy: 'EUR' });
  expect(el.dataset.currency).toBe('EUR');
  expect(el.getAttribute('aria-label')).toBe('3.00 euros');
  perRow().renderCell(el, 3, { ccy: 'bad1' });
  expect(el.textContent).toContain('\u26a0');
});

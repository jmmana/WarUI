import { expect, it, vi } from 'vitest';
import { GridConfigError } from './create-grid.js';
import { createCurrencyFormatting } from './currency-format.js';

const make = (extra = {}) =>
  createCurrencyFormatting({
    columns: [
      { id: 'fixed', currency: 'EUR' },
      { id: 'amount', currencyField: 'cur' },
    ],
    ...extra,
  });

it('uses ISO minor-unit digits', () => {
  const f = make();
  expect(f.getDisplay('amount', 1234, { cur: 'JPY' }).text).toBe('¥1,234');
  expect(f.getDisplay('amount', 1.5, { cur: 'BHD' }).text).toContain('1.500');
  expect(f.getDisplay('amount', 1.5, { cur: 'EUR' }).text).toContain('1.50');
  expect(f.getDisplay('fixed', 5).currency).toBe('EUR');
});

it('shows accounting negatives in parentheses', () => {
  const f = make({ currencySign: 'accounting' });
  expect(f.getDisplay('amount', -5, { cur: 'USD' }).text).toBe('($5.00)');
  f.setCurrencySign('standard');
  expect(f.getDisplay('amount', -5, { cur: 'USD' }).text).toBe('-$5.00');
});

it('labels with the name form and supports display styles', () => {
  const f = make();
  expect(f.getDisplay('amount', 12, { cur: 'EUR' }).label).toBe('12.00 euros');
  f.setCurrencyDisplay('code');
  expect(f.getDisplay('amount', 12, { cur: 'USD' }).text).toContain('USD');
});

it('groups totals by currency', () => {
  const f = make();
  const rows = [
    { amount: 10, cur: 'USD' },
    { amount: 5, cur: 'EUR' },
    { amount: 2, cur: 'USD' },
    { amount: 1, cur: undefined },
  ];
  const t = f.total('amount', rows);
  expect(t.map((x) => [x.currency, x.amount])).toEqual([
    ['EUR', 5],
    ['USD', 12],
  ]);
});

it('renders raw number and warns for invalid or missing codes', () => {
  const warn = vi.fn();
  const f = make({ onWarning: warn });
  expect(f.getDisplay('amount', 7, { cur: 'XXXX' })).toMatchObject({
    kind: 'raw',
    text: '7',
  });
  expect(f.getDisplay('amount', 7, { cur: 'ZZZ1' }).kind).toBe('raw');
  expect(f.getDisplay('amount', 7, {}).kind).toBe('raw');
  expect(warn).toHaveBeenCalled();
  expect(f.getDisplay('amount', null, {}).kind).toBe('empty');
});

it('keeps large amounts and validates input', () => {
  const f = make();
  expect(f.getDisplay('amount', 12345678901, { cur: 'USD' }).text).toBe(
    '$12,345,678,901.00',
  );
  expect(() => f.getDisplay('zz', 1)).toThrow(GridConfigError);
  expect(() => f.setCurrencyDisplay('x' as never)).toThrow(GridConfigError);
  const el = document.createElement('td');
  f.renderCell('amount', el, 3, { cur: 'EUR' });
  expect(el.dataset.currency).toBe('EUR');
});

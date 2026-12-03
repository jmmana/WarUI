import { expect, it } from 'vitest';
import { protectSpreadsheetValue } from './spreadsheet-formulas.js';

it.each(['=1', '+1', '-1', '@item', '\ttext', '\rtext', '  =1'])(
  'protects strings beginning with an unsafe spreadsheet character: %j',
  (value) => {
    expect(protectSpreadsheetValue(value, {})).toBe(`'${value}`);
    expect(protectSpreadsheetValue(value, { sanitizeFormulas: false })).toBe(
      value,
    );
  },
);

it('preserves non-string values and allows explicit strategies and triggers', () => {
  expect(protectSpreadsheetValue(-5, {})).toBe(-5);
  expect(
    protectSpreadsheetValue(' -=1', { formulaEscapeStrategy: 'strip' }),
  ).toBe('1');
  expect(
    protectSpreadsheetValue('=1', { formulaEscapeStrategy: 'prefixSpace' }),
  ).toBe(' =1');
  expect(protectSpreadsheetValue(':value', { formulaTriggerChars: ':' })).toBe(
    "':value",
  );
});

it('detects compatibility-equivalent formula characters without rewriting typed text', () => {
  const row = { label: '  ＝1+1' };
  const events: unknown[] = [];
  const onExportCellGuarded = (event: unknown) => events.push(event);
  const context = { row, columnId: 'label' } as const;
  expect(
    protectSpreadsheetValue(
      row.label,
      { onExportCellGuarded },
      { ...context, format: 'csv' },
    ),
  ).toBe("'  ＝1+1");
  expect(
    protectSpreadsheetValue(
      row.label,
      { onExportCellGuarded },
      { ...context, format: 'xlsx' },
    ),
  ).toBe(row.label);
  expect(
    protectSpreadsheetValue(
      -42,
      { onExportCellGuarded },
      { ...context, format: 'xlsx' },
    ),
  ).toBe(-42);
  expect(events).toEqual([
    { ...context, format: 'csv', value: row.label },
    { ...context, format: 'xlsx', value: row.label },
  ]);
});

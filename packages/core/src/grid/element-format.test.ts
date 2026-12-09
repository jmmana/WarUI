// @vitest-environment happy-dom
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { defineWarGrid, type WarGridElement } from './element.js';

type Row = Record<string, unknown>;

beforeAll(() => defineWarGrid());
afterEach(() => document.body.replaceChildren());

describe('<war-grid> column formats', () => {
  it('formats with the locale and follows its changes', () => {
    const grid = document.createElement('war-grid') as WarGridElement<Row>;
    grid.locale = 'en-US';
    grid.columns = [
      { id: 'n', field: 'n', format: { type: 'number' } },
      {
        id: 'm',
        field: 'm',
        format: { type: 'currency', currencyField: 'code' },
      },
      { id: 'd', field: 'd', format: { type: 'date' } },
      { id: 'bad', field: 'bad', format: { type: 'number' } },
    ];
    grid.rowData = [
      { n: 1234.5, m: 2, code: 'EUR', d: '2027-03-01', bad: 'n/a' },
    ];
    document.body.append(grid);
    const cells = () =>
      [...grid.querySelectorAll('[role=gridcell]')].map(
        (cell) => cell.textContent,
      );
    expect(cells()).toEqual(['1,234.5', '€2.00', '3/1/2027', 'n/a']);
    grid.locale = 'de-DE';
    expect(cells()[0]).toBe('1.234,5');
    expect(cells()[2]).toBe('1.3.2027');
  });
});

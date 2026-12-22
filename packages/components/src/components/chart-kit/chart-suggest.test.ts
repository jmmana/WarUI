import { describe, expect, it } from 'vitest';
import { suggestChart } from './chart-suggest.js';

const many = (count: number) =>
  Array.from({ length: count }, (_, i) => [`c${i}`, i]);

describe('suggestChart', () => {
  it('gives the table for no rows or no columns', () => {
    expect(suggestChart(['total'], [])).toMatchObject({
      view: 'table',
      alternatives: [],
      measureColumns: [],
    });
    expect(suggestChart([], [[]]).view).toBe('table');
  });

  it('gives a KPI for one row and one number', () => {
    expect(suggestChart(['total'], [[12]])).toMatchObject({
      view: 'kpi',
      alternatives: ['table'],
      measureColumns: [0],
      labelColumn: null,
    });
  });

  it('gives the table for one row with several measures or a text column', () => {
    expect(suggestChart(['a', 'b'], [[1, 2]]).view).toBe('table');
    expect(suggestChart(['city', 'total'], [['Cali', 2]]).view).toBe('table');
  });

  it('keeps a date next to a single value as context', () => {
    expect(suggestChart(['month', 'total'], [['2026-01', 5]])).toMatchObject({
      view: 'kpi',
      contextColumns: [0],
      isTimeSeries: false,
    });
  });

  it('reads numeric strings as numbers', () => {
    expect(suggestChart(['total'], [['1234.50']]).view).toBe('kpi');
  });

  it('gives a line for two or more distinct ISO dates', () => {
    const rows = [
      ['north', '2026-01-01T00:00:00Z', '10'],
      ['south', '2026-02-01T00:00:00Z', '12'],
    ];
    expect(suggestChart(['zone', 'date', 'sales'], rows)).toMatchObject({
      view: 'line',
      alternatives: ['bar', 'table'],
      labelColumn: 1,
      measureColumns: [2],
      isTimeSeries: true,
    });
  });

  it('does not use a date with one distinct value as the axis', () => {
    const rows = [
      ['2026-01', 'north', 1],
      ['2026-01', 'south', 2],
    ];
    expect(suggestChart(['month', 'zone', 'sales'], rows)).toMatchObject({
      view: 'bar',
      labelColumn: 1,
      contextColumns: [0],
      isTimeSeries: false,
    });
  });

  it('gives bars up to 30 categories and the table above', () => {
    expect(suggestChart(['c', 'n'], many(30))).toMatchObject({
      view: 'bar',
      alternatives: ['line', 'table'],
      labelColumn: 0,
    });
    expect(suggestChart(['c', 'n'], many(31))).toMatchObject({
      view: 'table',
      labelColumn: null,
      measureColumns: [1],
    });
  });

  it('ignores nulls, and an all-null column is not a measure', () => {
    const rows = [
      ['a', 1, null],
      ['b', null, null],
    ];
    expect(suggestChart(['c', 'n', 'empty'], rows)).toMatchObject({
      view: 'bar',
      measureColumns: [1],
    });
  });

  it('labels with an id-like column instead of measuring it', () => {
    for (const name of ['id', 'customer_id', 'customerId', 'código'])
      expect(
        suggestChart([name, 'total'], [
          [1, 10],
          [2, 20],
        ]),
      ).toMatchObject({ view: 'bar', labelColumn: 0, measureColumns: [1] });
    expect(suggestChart(['id'], [[7]]).view).toBe('table');
    expect(suggestChart(['paid'], [[7]]).view).toBe('kpi');
  });

  it('gives the table when there is no measure', () => {
    expect(suggestChart(['a', 'b'], [['x', 'y'], ['z', 'w']]).view).toBe('table');
  });

  it('pairs a measure with its previous value', () => {
    for (const name of ['previous', 'prior_sales', 'salesAnterior', 'previo'])
      expect(suggestChart(['sales', name], [[10, 8]])).toMatchObject({
        view: 'kpi',
        measureColumns: [0],
        comparisons: [{ current: 0, previous: 1 }],
      });
  });

  it('pairs several measures by name, in any column order', () => {
    const columns = ['zone', 'cost_prev', 'sales', 'cost', 'sales_prev'];
    const rows = [
      ['a', 1, 2, 3, 4],
      ['b', 1, 2, 3, 4],
    ];
    expect(suggestChart(columns, rows)).toMatchObject({
      measureColumns: [2, 3],
      comparisons: [
        { current: 3, previous: 1 },
        { current: 2, previous: 4 },
      ],
    });
  });
});

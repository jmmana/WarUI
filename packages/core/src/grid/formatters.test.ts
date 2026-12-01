import { expect, it, vi } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import { createFormattedColumns } from './formatters.js';

type Row = { id: number; revenue: number; cost: number };
const rows: Row[] = [
  { id: 1, revenue: 100, cost: 75 },
  { id: 2, revenue: 200, cost: 100 },
  { id: 3, revenue: 50, cost: 40 },
];
const make = () =>
  createGrid<Row>({
    batching: 'sync',
    rows,
    getRowId: (r) => r.id,
    columns: [
      { id: 'id', field: 'id' },
      {
        id: 'margin',
        valueGetter: (r) => (r.revenue - r.cost) / r.revenue,
      },
    ],
  });
const pct = ({ value, locale }: { value: unknown; locale: string }) =>
  new Intl.NumberFormat(locale, { style: 'percent' }).format(value as number);

it('passes value, row, column and locale and keeps raw sorting', () => {
  const api = make();
  const formatter = vi.fn(pct);
  const f = createFormattedColumns(api, {
    columns: [{ id: 'margin', formatter }],
  });
  expect(f.formatCell(rows[0] as Row, 'margin').text).toBe('25%');
  const params = formatter.mock.calls[0]?.[0] as unknown as Record<
    string,
    unknown
  >;
  expect(Object.keys(params).sort()).toEqual([
    'column',
    'locale',
    'row',
    'value',
  ]);
  expect(params.locale).toBe('en-US');
  api.setSort([{ columnId: 'margin', direction: 'asc' }]);
  expect(api.getVisibleRows().map((r) => r.id)).toEqual([3, 1, 2]);
});

it('returns raw or formatted values by row id', () => {
  const api = make();
  const f = createFormattedColumns(api, {
    columns: [{ id: 'margin', formatter: pct }],
  });
  expect(f.getCellValue('1', 'margin')).toBe(0.25);
  expect(f.getCellValue('1', 'margin', { formatted: true })).toBe('25%');
  expect(f.getCellValue('9', 'margin')).toBeUndefined();
  expect(f.getCellLabel(rows[1] as Row, 'margin')).toBe('50%');
});

it('contains formatter errors and logs once per column', () => {
  const api = make();
  const onError = vi.fn();
  const f = createFormattedColumns(api, {
    onError,
    columns: [
      {
        id: 'margin',
        formatter: () => {
          throw new Error('bad');
        },
      },
    ],
  });
  expect(f.formatCell(rows[0] as Row, 'margin')).toMatchObject({
    text: '0.25',
    error: true,
  });
  f.formatCell(rows[1] as Row, 'margin');
  expect(onError).toHaveBeenCalledOnce();
});

it('rejects async formatters and coerces non-strings', () => {
  const api = make();
  const onError = vi.fn();
  const f = createFormattedColumns(api, {
    onError,
    columns: [
      { id: 'margin', formatter: () => Promise.resolve('x') },
      { id: 'id', formatter: ({ value }) => (value as number) * 2 },
    ],
  });
  expect(f.formatCell(rows[0] as Row, 'margin').error).toBe(true);
  expect(onError).toHaveBeenCalledOnce();
  expect(f.formatCell(rows[0] as Row, 'id').text).toBe('2');
});

it('filters on raw values unless filterUsesFormatted is set', () => {
  const api = make();
  const f = createFormattedColumns(api, {
    columns: [{ id: 'margin', formatter: pct }],
  });
  f.setFilter('margin', '25%');
  expect(api.getRowCount()).toBe(0);
  f.setFilter('margin', '0.25');
  expect(api.getVisibleRows().map((r) => r.id)).toEqual([1]);
  const g = make();
  const h = createFormattedColumns(g, {
    columns: [{ id: 'margin', formatter: pct, filterUsesFormatted: true }],
  });
  h.setFilter('margin', '25%');
  expect(g.getVisibleRows().map((r) => r.id)).toEqual([1]);
  h.setFilter('margin', '');
  expect(g.getRowCount()).toBe(3);
});

it('exports raw or formatted CSV and validates columns', () => {
  const api = make();
  const f = createFormattedColumns(api, {
    columns: [{ id: 'margin', formatter: pct }],
  });
  expect(f.exportCsv({ download: false }).text).toContain('\r\n1,0.25');
  f.setExportUsesFormatted(true);
  expect(f.exportCsv({ download: false }).text).toContain('\r\n1,25%');
  expect(() =>
    createFormattedColumns(api, { columns: [{ id: 'zz' }] }),
  ).toThrow(GridConfigError);
});

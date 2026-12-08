import { expect, it, vi } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import {
  createPivotColumns,
  type PivotColumnsOptions,
} from './pivot-columns.js';

interface Sale {
  id: number;
  region: string;
  year: number | null;
  quarter: string;
  revenue: number;
  units: number;
}

const years = [2022, 2021, 2023, 2024];
const rows: Sale[] = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  region: i % 2 ? 'S' : 'N',
  year: years[i % 4] as number,
  quarter: `Q${(Math.floor(i / 4) % 2) + 1}`,
  revenue: i + 1,
  units: 1,
}));
const flags: PivotColumnsOptions['columns'] = [
  { id: 'year', enablePivot: true },
  { id: 'quarter', enablePivot: true },
  { id: 'revenue', enableValue: true },
  { id: 'units', enableValue: true },
  { id: 'region' },
];
const make = (data: Sale[] = rows, extra: PivotColumnsOptions = {}) => {
  const api = createGrid<Sale>({
    batching: 'sync',
    rows: data,
    getRowId: (r) => r.id,
    columns: [
      { id: 'region', field: 'region' },
      { id: 'year', field: 'year' },
      { id: 'quarter', field: 'quarter' },
      { id: 'revenue', field: 'revenue' },
      { id: 'units', field: 'units' },
    ],
  });
  const pivot = createPivotColumns(api, {
    columns: flags,
    pivot: {
      columns: ['year'],
      valueFields: [{ columnId: 'revenue', label: 'Revenue' }],
    },
    ...extra,
  });
  return { api, pivot };
};

it('creates one column per key combination times value fields', () => {
  const { pivot } = make();
  expect(pivot.getPivotResultColumns()).toHaveLength(4);
  const two = make(rows, {
    pivot: {
      columns: ['year'],
      valueFields: [{ columnId: 'revenue' }, { columnId: 'units' }],
    },
  });
  expect(two.pivot.getPivotResultColumns()).toHaveLength(8);
  const nested = make(rows, {
    pivot: {
      columns: ['year', 'quarter'],
      valueFields: [{ columnId: 'revenue' }],
    },
  });
  expect(nested.pivot.getPivotResultColumns().length).toBe(8);
});

it('orders numerically by default and nests header groups', () => {
  const { pivot } = make(rows, {
    pivot: {
      columns: ['year', 'quarter'],
      valueFields: [{ columnId: 'revenue', label: 'Revenue' }],
    },
  });
  const cols = pivot.getPivotResultColumns();
  expect(cols.map((c) => c.keyPath[0])).toEqual([
    '2021',
    '2021',
    '2022',
    '2022',
    '2023',
    '2023',
    '2024',
    '2024',
  ]);
  const h = pivot.getPivotHeaderGroups();
  expect(h.groups).toHaveLength(2);
  expect(h.groups[0]?.[0]).toEqual({ label: '2021', colSpan: 2, colIndex: 1 });
  expect(h.groups[0]?.[1]).toEqual({ label: '2022', colSpan: 2, colIndex: 3 });
  expect(h.groups[1]?.[1]).toEqual({ label: 'Q2', colSpan: 1, colIndex: 2 });
  expect(cols[3]?.ariaLabel).toBe('2022, Q2, Revenue (Sum)');
});

it('applies columnKeyComparator and lets it change at runtime', () => {
  const { pivot } = make(rows, {
    pivot: {
      columns: ['year'],
      valueFields: [{ columnId: 'revenue' }],
      columnKeyComparator: (a, b) => Number(b) - Number(a),
    },
  });
  expect(pivot.getPivotResultColumns().map((c) => c.keyPath[0])).toEqual([
    '2024',
    '2023',
    '2022',
    '2021',
  ]);
  pivot.setColumnKeyComparator(undefined);
  expect(pivot.getPivotResultColumns()[0]?.keyPath[0]).toBe('2021');
});

it('gives deterministic escaped ids', () => {
  const odd = rows.map((r, i) => ({
    ...r,
    quarter: ['a.b/c', '😀', 'x|y', 'z:1'][i % 4] as string,
  }));
  const a = make(odd, {
    pivot: { columns: ['quarter'], valueFields: [{ columnId: 'revenue' }] },
  });
  const b = make(odd.slice().reverse(), {
    pivot: { columns: ['quarter'], valueFields: [{ columnId: 'revenue' }] },
  });
  const ids = a.pivot.getPivotResultColumns().map((c) => c.id);
  expect(ids.sort()).toEqual(
    b.pivot
      .getPivotResultColumns()
      .map((c) => c.id)
      .sort(),
  );
  for (const id of ids) {
    expect(id).not.toMatch(/[./😀]/u);
    expect(id.startsWith('pivot:')).toBe(true);
  }
  expect(new Set(ids).size).toBe(4);
});

it('puts null keys in a blank column', () => {
  const data = rows.map((r, i) => (i === 0 ? { ...r, year: null } : r));
  const { pivot } = make(data);
  const cols = pivot.getPivotResultColumns();
  expect(cols).toHaveLength(5);
  expect(cols.at(-1)?.keyPath).toEqual(['(blank)']);
});

it('fires when the set of result columns changes', () => {
  const onPivotResultColumnsChange = vi.fn();
  const { api, pivot } = make(rows, { onPivotResultColumnsChange });
  api.setRows([...rows, { ...rows[0]!, id: 99, year: 2025 }]);
  expect(onPivotResultColumnsChange).toHaveBeenCalledTimes(1);
  const event = onPivotResultColumnsChange.mock.calls[0]?.[0] as {
    added: string[];
  };
  expect(event.added).toHaveLength(1);
  expect(pivot.getPivotResultColumns()).toHaveLength(5);
  api.setRows(rows.filter((r) => r.year !== 2021));
  expect(pivot.getPivotResultColumns()).toHaveLength(3);
  expect(onPivotResultColumnsChange).toHaveBeenCalledTimes(2);
  api.setRows(rows.filter((r) => r.year !== 2021).map((r) => ({ ...r })));
  expect(onPivotResultColumnsChange).toHaveBeenCalledTimes(2);
});

it('aggregates rows per result column and labels headers', () => {
  const { pivot } = make(rows, {
    pivot: {
      columns: ['year'],
      valueFields: [{ columnId: 'revenue', label: 'Revenue' }],
      columnHeaderLabel: ({ keyPath }) => `Year ${keyPath.join('')}`,
    },
  });
  const col = pivot.getPivotResultColumns()[0]!;
  expect(col.header).toBe('Year 2021');
  expect(col.ariaLabel).toBe('2021, Revenue (Sum)');
  const north = rows.filter((r) => r.region === 'N');
  const expected = north
    .filter((r) => r.year === 2021)
    .reduce((s, r) => s + r.revenue, 0);
  expect(pivot.getColumnValue(north, col.id)).toBe(expected || undefined);
  expect(() => pivot.getColumnValue(rows, 'nope')).toThrow(GridConfigError);
});

it('validates fields and updates with setPivotColumns', () => {
  const { pivot } = make();
  expect(() => pivot.setPivotColumns(['region'])).toThrow(GridConfigError);
  expect(() => pivot.setPivotColumns(['nope'])).toThrow('unknown column');
  expect(() => pivot.setPivotColumns(['year', 'year'])).toThrow('duplicate');
  pivot.setPivotColumns(['quarter']);
  expect(pivot.getPivotColumns()).toEqual(['quarter']);
  expect(pivot.getPivotResultColumns()).toHaveLength(2);
  expect(() =>
    make(rows, { pivot: { valueFields: [{ columnId: 'year' }] } }),
  ).toThrow(GridConfigError);
});

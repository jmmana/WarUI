import { describe, expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import type { ValueCacheExpiry } from './value-cache.js';

interface Item {
  readonly id: string;
  readonly n: number;
}

const rows: readonly Item[] = [
  { id: 'a', n: 2 },
  { id: 'b', n: 1 },
];

function setup(expireOn?: ValueCacheExpiry, cacheValue?: boolean) {
  const getter = vi.fn((row: Item) => row.n * 10);
  const grid = createGrid<Item>({
    rows,
    columns: [
      {
        id: 'x',
        header: 'X',
        valueGetter: getter,
        ...(cacheValue !== undefined && { cacheValue }),
      },
    ],
    getRowId: (row) => row.id,
    valueCache: expireOn ? { expireOn } : true,
  });
  const readAll = () =>
    grid.getState().rows.map((row) => grid.getCellValue(row, 'x'));
  return { grid, getter, readAll };
}

describe('value getter cache', () => {
  it('runs a getter once per row until that row changes', () => {
    const { grid, getter, readAll } = setup();
    expect(readAll()).toEqual([20, 10]);
    readAll();
    expect(getter).toHaveBeenCalledTimes(2);
    grid.setRows([{ id: 'a', n: 5 }, grid.getState().rows[1]!]);
    grid.flush();
    expect(readAll()).toEqual([50, 10]);
    expect(getter).toHaveBeenCalledTimes(3);
  });

  it('drops everything on any change with anyChange', () => {
    const { grid, getter, readAll } = setup('anyChange');
    readAll();
    grid.setRows([...grid.getState().rows]);
    grid.flush();
    readAll();
    expect(getter).toHaveBeenCalledTimes(4);
  });

  it('keeps entries by id until cleared with manual', () => {
    const { grid, getter, readAll } = setup('manual');
    readAll();
    grid.setRows([{ id: 'a', n: 5 }, grid.getState().rows[1]!]);
    grid.flush();
    expect(readAll()).toEqual([20, 10]);
    grid.clearValueCache(['a']);
    expect(readAll()).toEqual([50, 10]);
    expect(getter).toHaveBeenCalledTimes(3);
  });

  it('leaves a column with cacheValue false alone', () => {
    const { getter, readAll } = setup(undefined, false);
    readAll();
    readAll();
    expect(getter).toHaveBeenCalledTimes(4);
  });
});

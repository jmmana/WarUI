import { describe, expect, it } from 'vitest';
import { createGrid } from './create-grid.js';
import { createPrimitiveSource, type PrimitiveRow } from './primitive-list.js';

const mk = () => {
  const source = createPrimitiveSource<string>({
    primitiveSource: ['North', 'South', 'North'],
    valueColumn: 'region',
  });
  const grid = createGrid<PrimitiveRow<string>>({
    batching: 'sync',
    development: false,
    rows: source.toRows(),
    columns: [{ id: 'region', field: 'region', header: 'Region' }],
    getRowId: (r) => r.__key,
  });
  return { source, grid };
};

describe('primitive list binding', () => {
  it('selects equal entries independently', () => {
    const { source, grid } = mk();
    const [k0, , k2] = source.items.map((i) => i.key) as [
      string,
      string,
      string,
    ];
    grid.selectRows([k2]);
    expect((grid.getSelection() as { ids?: string[] }).ids).toEqual([k2]);
    expect(k0).not.toBe(k2);
  });

  it('keeps selection on the same item after reorder', () => {
    const { source, grid } = mk();
    const keys = source.items.map((i) => i.key);
    grid.selectRows([keys[2]!]);
    source.reorder([keys[2]!, keys[0]!, keys[1]!]);
    grid.setRows(source.toRows());
    expect((grid.getSelection() as { ids?: string[] }).ids).toEqual([keys[2]]);
    expect(source.items[0]?.key).toBe(keys[2]);
    expect(() => source.reorder([keys[0]!])).toThrow();
  });

  it('reports a binding error at the affected entry', () => {
    const s = createPrimitiveSource<unknown>({
      primitiveSource: ['a', 5, null],
      itemType: 'string',
    });
    expect(s.errors).toHaveLength(1);
    expect(s.errors[0]).toMatchObject({ index: 1, key: '1' });
  });

  it('handles duplicate keys, sparse arrays, nulls and announcements', () => {
    const s = createPrimitiveSource<string | null>({
      primitiveSource: ['x', 'y', null],
      getItemKey: () => 'same',
    });
    expect(new Set(s.items.map((i) => i.key)).size).toBe(3);
    expect(s.errors).toHaveLength(2);
    const sparse = createPrimitiveSource<number>({
      primitiveSource: [1, , 3] as number[],
    });
    expect(sparse.items).toHaveLength(3);
    expect(sparse.toRows()[1]?.value).toBeNull();
    const added = sparse.add(9);
    expect(sparse.describe(added.key)).toBe('9, item 4 of 4');
    expect(sparse.describe('nope')).toBe('');
    expect(sparse.getItemKey(0)).toBe('0');
    expect(() =>
      createPrimitiveSource({ primitiveSource: 1 as never }),
    ).toThrow();
  });
});

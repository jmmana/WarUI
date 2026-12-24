import type { WarDataView } from '@warlockcode/warui';
import type { DataViewHarness } from '@warlockcode/warui/testing';

/** One sample test: its source, shown in the page, and what runs it. */
export interface HarnessSample {
  code: string;
  run(grid: DataViewHarness, element: WarDataView): Promise<void>;
}

/** Fails a sample with the harness query it came from. */
function assertEqual(query: string, actual: unknown, expected: unknown): void {
  const [got, wanted] = [JSON.stringify(actual), JSON.stringify(expected)];
  if (got !== wanted)
    throw new Error(`${query}: expected ${wanted}, got ${got}`);
}

export const HARNESS_SAMPLES: Readonly<Record<string, HarnessSample>> = {
  sorting: {
    code: `await grid.sortBy('price', 'desc');
expect((await grid.getState()).rows[0]).toBe('wdv-row-3');`,
    async run(grid) {
      await grid.sortBy('price', 'desc');
      assertEqual(
        "getState().rows[0] after sortBy('price', 'desc')",
        (await grid.getState()).rows[0],
        'wdv-row-3',
      );
    },
  },
  selection: {
    code: `await grid.selectRow(2);
expect((await grid.getState()).selectedKeys).toEqual([2]);`,
    async run(grid) {
      await grid.selectRow(2);
      assertEqual(
        'getState().selectedKeys after selectRow(2)',
        (await grid.getState()).selectedKeys,
        [2],
      );
    },
  },
  filtering: {
    code: `await grid.typeInFilter('fig');
expect((await grid.getState()).rows).toEqual(['wdv-row-1']);`,
    async run(grid) {
      await grid.typeInFilter('fig');
      assertEqual(
        "getState().rows after typeInFilter('fig')",
        (await grid.getState()).rows,
        ['wdv-row-1'],
      );
    },
  },
  editing: {
    code: `element.setItemField(2, 'name', 'Green apple');
expect((await grid.getCell(2)).textContent).toContain('Green apple');`,
    async run(grid, element) {
      element.setItemField(2, 'name', 'Green apple');
      const text = (await grid.getCell(2)).textContent ?? '';
      assertEqual(
        "getCell(2) has 'Green apple'",
        text.includes('Green apple'),
        true,
      );
    },
  },
};

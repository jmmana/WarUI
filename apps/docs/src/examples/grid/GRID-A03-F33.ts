import { createGrid, createSparseCells } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const cells = createSparseCells({ rowCount: 100, columnCount: 8, emptyValue: '-' });
cells.setCellData(2, 3, 'Standup');
cells.getCellData(0, 0); // '-'
cells.clearCell(2, 3);   // releases the entry`;

export default {
  featureId: 'GRID-A03-F33',
  title: 'Sparse unbound cell storage',
  description: 'A blank grid that stores only the cells you write.',
  expectedBehavior:
    'Untouched cells return the empty value. Writing changes one coordinate. Clearing releases its entry. Bad indexes show an error beside the controls.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'unbound',
      description: 'Marks storage without records.',
    },
    { kind: 'Property', name: 'rowCount', description: 'Logical rows.' },
    { kind: 'Property', name: 'columnCount', description: 'Logical columns.' },
    { kind: 'Method', name: 'getCellData', description: 'Reads a coordinate.' },
    {
      kind: 'Method',
      name: 'setCellData',
      description: 'Writes a coordinate.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const cells = createSparseCells<string>({
      rowCount: 4,
      columnCount: 4,
      emptyValue: '-',
    });
    type Row = Record<string, string> & { id: string };
    const rows = (): Row[] =>
      Array.from({ length: cells.rowCount }, (_, r) => {
        const row = { id: String(r) } as Row;
        for (let c = 0; c < cells.columnCount; c++)
          row[`c${c}`] = String(cells.getCellData(r, c));
        return row;
      });
    const build = () =>
      createGrid<Row>({
        batching: 'sync',
        getRowId: (r) => r.id,
        rows: rows(),
        columns: Array.from({ length: cells.columnCount }, (_, c) => ({
          id: `c${c}`,
          field: `c${c}`,
          header: `Column ${c + 1}`,
        })),
      });
    const demo = mountGridDemo(target, {
      grid: build(),
      label: 'Sparse cells',
      height: 260,
      selection: 'none',
    });
    const field = (label: string, type: string, value: string) =>
      demo.input(label, { type, value }, () => undefined);
    const row = field('Row', 'number', '1');
    const col = field('Column', 'number', '1');
    const val = field('Value', 'text', 'Standup');
    const info = demo.output('Stored cell count', '', 'Storage');
    const err = demo.output('Write error', '', 'Errors');
    err.setAttribute('role', 'alert');
    const draw = () => {
      demo.setGrid(build());
      info.value = `Stored cells: ${cells.size} of ${cells.rowCount * cells.columnCount}`;
    };
    const run = (fn: () => void) => {
      err.value = '';
      try {
        fn();
      } catch (e) {
        err.value = e instanceof Error ? e.message : String(e);
      }
      draw();
    };
    demo.button('Write cell', () =>
      run(() =>
        cells.setCellData(
          Number(row.value) - 1,
          Number(col.value) - 1,
          val.value,
        ),
      ),
    );
    demo.button('Clear cell', () =>
      run(() => cells.clearCell(Number(row.value) - 1, Number(col.value) - 1)),
    );
    demo.button('Set dimensions to 6 by 6', () =>
      run(() => void cells.resize(6, 6)),
    );
    draw();
  },
} satisfies Example;

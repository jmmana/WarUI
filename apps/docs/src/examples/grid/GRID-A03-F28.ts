import {
  createGrid,
  createMatrixSource,
  validateMatrix,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const result = createMatrixSource({
  data: measurements,            // never transposed
  arrayLayout: 'columns',        // or 'rows'
  columnKeys: ['t', 'x', 'y'],
});
if (!result.ok) console.error(result.errors);
else result.source.setCellValue(1, 2, 42); // writes data[2][1]`;
const keys = ['t', 'x', 'y'];

export default {
  featureId: 'GRID-A03-F28',
  title: 'Matrix and column-array binding',
  description:
    'Show arrays stored per row or per column without transposing them.',
  expectedBehavior:
    'Both orientations display the same cell matrix. Edits go to the backing array. A ragged shape reports a validation error.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'arrayLayout',
      description: "'rows' or 'columns'.",
    },
    {
      kind: 'Property',
      name: 'columnKeys',
      description: 'One key per matrix column.',
    },
    {
      kind: 'Method',
      name: 'getRowKey',
      description: 'Stable key of a row index.',
    },
    {
      kind: 'Method',
      name: 'getCellValue',
      description: 'Reads a cell using the layout.',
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
    const rowMajor: unknown[][] = [
      [0, 1.5, 2.5],
      [1, 1.7, 2.4],
    ];
    const colMajor: unknown[][] = [
      [0, 1],
      [1.5, 1.7],
      [2.5, 2.4],
    ];
    let layout: 'rows' | 'columns' = 'rows';
    const current = () => {
      const data = layout === 'rows' ? rowMajor : colMajor;
      const result = createMatrixSource({
        data,
        arrayLayout: layout,
        columnKeys: keys,
      });
      return result.ok ? result.source : undefined;
    };
    type Row = Record<string, unknown> & { id: string };
    const rows = (): Row[] =>
      (current()?.toRows() ?? []).map((r, i) => ({ ...r, id: String(i) }));
    const grid = createGrid<Row>({
      batching: 'sync',
      getRowId: (r) => r.id,
      rows: rows(),
      columns: keys.map((k) => ({ id: k, field: k, header: k })),
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Matrix cells',
      height: 260,
      selection: 'none',
    });
    const backing = demo.output('Backing array', '', 'Source');
    const status = demo.output('Matrix status', '', 'Result');
    const draw = () => {
      const data = layout === 'rows' ? rowMajor : colMajor;
      grid.setRows(rows());
      demo.refresh();
      backing.value = `Layout: ${layout}; backing array: ${JSON.stringify(data)}`;
    };
    demo.button('Use row arrays', () => {
      layout = 'rows';
      status.value = 'Showing row arrays';
      draw();
    });
    demo.button('Use column arrays', () => {
      layout = 'columns';
      status.value = 'Showing column arrays';
      draw();
    });
    demo.button('Edit cell row 2, column y', () => {
      current()?.setCellValue(1, 2, 99);
      status.value = 'Edited row 2, column y';
      draw();
    });
    demo.button('Append observation', () => {
      current()?.appendRow([2, 1.9, 2.2]);
      status.value = 'Appended an observation';
      draw();
    });
    demo.button('Check a ragged shape', () => {
      const errors = validateMatrix([[1, 2, 3], [4]], keys);
      status.value = `Invalid: ${errors[0]?.message}`;
    });
    draw();
  },
} satisfies Example;

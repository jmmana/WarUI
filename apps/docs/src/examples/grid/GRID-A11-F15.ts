import { createCellSelectionModel } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows, pageColumns } from './_demo/page-demo.js';

const source =
  "const cells = createCellSelectionModel(() => 'cell');\nconst order = pageColumns.map((column) => column.id);\nlet index = (_: unknown) => -1;\nlet report = (_row: number, _col: number, _id: string) => {};\nconst { grid, demo } = mountPageDemo(target, {\n  view: {\n    selection: 'none',\n    cellClass: (row, columnId) => (cells.has({ row: index(row), col: order.indexOf(columnId) }) ? 'changed' : undefined),\n    onActiveCellChange: (cell) => {\n      if (!cell || cell.rowIndex < 0) return;\n      report(cell.rowIndex, cell.colIndex, cell.columnId);\n    },\n  },\n});\nindex = (row) => grid.getVisibleRows().indexOf(row as (typeof pageRows)[number]);\nconst picked = demo.output('Selected cell', 'none');\nreport = (row, col, id) => {\n  cells.start({ row, col });\n  picked.textContent = `row ${row + 1}, ${id}`;\n  queueMicrotask(() => demo.refresh());\n};";

export default {
  featureId: 'GRID-A11-F15',
  title: 'Single cell selection mode',
  description:
    'Switches the selection unit from rows to cells, so one cell at a time is selected and highlighted.',
  expectedBehavior: 'Clicking a cell selects only that cell and reports it.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'createCellSelectionModel',
      description: 'cell keeps one selected cell.',
    },
    { kind: 'Method', name: 'has', description: 'Whether a cell is selected.' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const cells = createCellSelectionModel(() => 'cell');
    const order = pageColumns.map((column) => column.id);
    let index = (_: unknown) => -1;
    let report = (_row: number, _col: number, _id: string) => {};
    const { grid, demo } = mountPageDemo(target, {
      view: {
        selection: 'none',
        cellClass: (row, columnId) =>
          cells.has({ row: index(row), col: order.indexOf(columnId) })
            ? 'changed'
            : undefined,
        onActiveCellChange: (cell) => {
          if (!cell || cell.rowIndex < 0) return;
          report(cell.rowIndex, cell.colIndex, cell.columnId);
        },
      },
    });
    index = (row) =>
      grid.getVisibleRows().indexOf(row as (typeof pageRows)[number]);
    const picked = demo.output('Selected cell', 'none');
    report = (row, col, id) => {
      cells.start({ row, col });
      picked.textContent = `row ${row + 1}, ${id}`;
      queueMicrotask(() => demo.refresh());
    };
  },
} satisfies Example;

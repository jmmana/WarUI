import { createCellSelectionModel } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows, pageColumns } from './_demo/page-demo.js';

const source =
  "const cells = createCellSelectionModel();\nconst order = pageColumns.map((column) => column.id);\nlet index = (_: unknown) => -1;\nconst { grid, demo } = mountPageDemo(target, {\n  view: {\n    selection: 'none',\n    cellClass: (row, columnId) => (cells.has({ row: index(row), col: order.indexOf(columnId) }) ? 'changed' : undefined),\n  },\n});\nindex = (row) => grid.getVisibleRows().indexOf(row as (typeof pageRows)[number]);\nconst count = demo.stat('Cells', '0');\nconst cellAt = (event: Event) => {\n  const cell = (event.target as Element).closest('[role=gridcell]');\n  const line = cell?.parentElement;\n  return cell && line ? { row: Number(line.dataset.row), col: [...line.children].indexOf(cell) } : undefined;\n};\nconst paint = () => {\n  count.set(String(cells.getCellCount()));\n  demo.refresh();\n};\nconst element = demo.view.gridElement;\nelement.addEventListener('mousedown', (event) => {\n  const cell = cellAt(event);\n  if (!cell) return;\n  event.preventDefault();\n  if (event.shiftKey) cells.extend(cell);\n  else cells.start(cell, event.ctrlKey || event.metaKey);\n  paint();\n});\nelement.addEventListener('mouseover', (event) => {\n  const cell = cellAt(event);\n  if (cell && event.buttons === 1) {\n    cells.extend(cell);\n    paint();\n  }\n});\ndemo.button('Select 3 x 3', () => {\n  cells.start({ row: 0, col: 0 });\n  cells.extend({ row: 2, col: 2 });\n  paint();\n});";

export default {
  featureId: 'GRID-A11-F16',
  title: 'Rectangular cell range selection',
  description:
    'Selects rectangular ranges of cells with mouse drag, Shift+click or Shift+Arrow. Ctrl adds extra disjoint ranges. Ranges support copying as TSV and aggregate summaries, which are essential for spreadsheet-style analysis.',
  expectedBehavior:
    'Drag or Shift+click selects a rectangle; Ctrl adds another one.',
  status: 'experimental',
  controls: [],
  api: [
    { kind: 'Method', name: 'start', description: 'Begins a range' },
    { kind: 'Option', name: 'add keeps others.', description: '' },
    { kind: 'Method', name: 'extend', description: 'Moves the far corner.' },
    {
      kind: 'Method',
      name: 'getCellCount',
      description: 'Distinct selected cells.',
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
    const cells = createCellSelectionModel();
    const order = pageColumns.map((column) => column.id);
    let index = (_: unknown) => -1;
    const { grid, demo } = mountPageDemo(target, {
      view: {
        selection: 'none',
        cellClass: (row, columnId) =>
          cells.has({ row: index(row), col: order.indexOf(columnId) })
            ? 'changed'
            : undefined,
      },
    });
    index = (row) =>
      grid.getVisibleRows().indexOf(row as (typeof pageRows)[number]);
    const count = demo.stat('Cells', '0');
    const cellAt = (event: Event) => {
      const cell = (event.target as Element).closest('[role=gridcell]');
      const line = cell?.parentElement;
      return cell && line
        ? {
            row: Number(line.dataset.row),
            col: [...line.children].indexOf(cell),
          }
        : undefined;
    };
    const paint = () => {
      count.set(String(cells.getCellCount()));
      demo.refresh();
    };
    const element = demo.view.gridElement;
    element.addEventListener('mousedown', (event) => {
      const cell = cellAt(event);
      if (!cell) return;
      event.preventDefault();
      if (event.shiftKey) cells.extend(cell);
      else cells.start(cell, event.ctrlKey || event.metaKey);
      paint();
    });
    element.addEventListener('mouseover', (event) => {
      const cell = cellAt(event);
      if (cell && event.buttons === 1) {
        cells.extend(cell);
        paint();
      }
    });
    demo.button('Select 3 x 3', () => {
      cells.start({ row: 0, col: 0 });
      cells.extend({ row: 2, col: 2 });
      paint();
    });
  },
} satisfies Example;

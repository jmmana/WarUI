import { createCellSelectionModel } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows, pageColumns } from './_demo/page-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createCellSelectionModel,
  defineWarGrid,
  type ColumnDef,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const pageColumns: ColumnDef<any>[] = [
  { id: 'id', header: 'Id', field: 'id', width: 80 },
  { id: 'subject', header: 'Subject', field: 'subject', width: 220 },
  { id: 'owner', header: 'Owner', field: 'owner', width: 120 },
  { id: 'amount', header: 'Amount', field: 'amount', width: 120 },
];
const pageRows = Array.from({ length: 500 }, (_, i) => ({
  id: i + 1,
  subject: \`Ticket \${i + 1}\`,
  owner: ['Ana', 'Ben', 'Cleo', 'Dev'][(i * 7) % 4]!,
  amount: (i * 7919) % 900,
}));
const toolbar = target.appendChild(document.createElement('div'));
const addStat = (label: string, initial = '') => {
  const element = toolbar.appendChild(document.createElement('span'));
  const set = (text: string) => (element.textContent = label + ': ' + text);
  set(initial);
  return { element, set };
};
const addButton = (
  label: string,
  run: () => void,
  _options?: { primary?: boolean; pressed?: boolean },
) => {
  const element = toolbar.appendChild(document.createElement('button'));
  element.type = 'button';
  element.textContent = label;
  element.addEventListener('click', run);
  return element;
};
const cells = createCellSelectionModel();
const order = pageColumns.map((column) => column.id);
let index = (_: unknown) => -1;
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Tickets';
warGrid.rowData = pageRows;
warGrid.columns = pageColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
warGrid.selectionMode = 'none';
warGrid.viewOptions = {
  cellClass: (row, columnId) =>
    cells.has({ row: index(row), col: order.indexOf(columnId) })
      ? 'changed'
      : undefined,
};
target.append(warGrid);
index = (row) =>
  warGrid.api!.getVisibleRows().indexOf(row as (typeof pageRows)[number]);
const count = addStat('Cells', '0');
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
  warGrid.refresh();
};
const element = warGrid.view!.gridElement;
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
addButton('Select 3 x 3', () => {
  cells.start({ row: 0, col: 0 });
  cells.extend({ row: 2, col: 2 });
  paint();
});
`;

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
  sources: gridSources(snippet),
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

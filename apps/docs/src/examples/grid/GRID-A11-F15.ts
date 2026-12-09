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
const panel = target.appendChild(document.createElement('div'));
const addOutput = (label: string, initial = '', _title?: string) => {
  const result = panel.appendChild(document.createElement('output'));
  result.setAttribute('aria-label', label);
  result.value = initial;
  return result;
};
const cells = createCellSelectionModel(() => 'cell');
const order = pageColumns.map((column) => column.id);
let index = (_: unknown) => -1;
let report = (_row: number, _col: number, _id: string) => {};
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
  onActiveCellChange: (cell) => {
    if (!cell || cell.rowIndex < 0) return;
    report(cell.rowIndex, cell.colIndex, cell.columnId);
  },
};
target.append(warGrid, panel);
index = (row) =>
  warGrid.api!.getVisibleRows().indexOf(row as (typeof pageRows)[number]);
const picked = addOutput('Selected cell', 'none');
report = (row, col, id) => {
  cells.start({ row, col });
  picked.textContent = \`row \${row + 1}, \${id}\`;
  queueMicrotask(() => warGrid.refresh());
};
`;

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
  sources: gridSources(snippet),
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

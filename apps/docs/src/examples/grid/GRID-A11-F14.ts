import type { Example } from '../../lib/examples.js';
import { mountSelectDemo } from './_demo/select-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  attachGridKeyboard,
  createKitSelection,
  defineWarGrid,
  type ColumnDef,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const pageRows = Array.from({ length: 500 }, (_, i) => ({
  id: i + 1,
  subject: \`Ticket \${i + 1}\`,
  owner: ['Ana', 'Ben', 'Cleo', 'Dev'][(i * 7) % 4]!,
  amount: (i * 7919) % 900,
}));
const pageColumns: ColumnDef<any>[] = [
  { id: 'id', header: 'Id', field: 'id', width: 80 },
  { id: 'subject', header: 'Subject', field: 'subject', width: 220 },
  { id: 'owner', header: 'Owner', field: 'owner', width: 120 },
  { id: 'amount', header: 'Amount', field: 'amount', width: 120 },
];
let extend = (_row: number) => {};
const selection = createKitSelection({
  onSelectionChanged: () => warGrid.refresh(),
});
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Tickets';
warGrid.rowData = pageRows;
warGrid.columns = pageColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
warGrid.selectionMode = 'multiple';
warGrid.viewOptions = {
  isRowSelected: (id) => selection.isSelected(id),
  onRowActivate: (id, _row, event) => {
    if (event.shiftKey) selection.extendTo(id, ids());
    else if (event.ctrlKey || event.metaKey || event.type === 'keydown')
      selection.toggle(id, 'ui');
    else selection.set([id], 'ui');
  },
};
target.append(warGrid);
const ids = (): string[] =>
  warGrid.api!.getVisibleRows().map((row: any) => String(row.id));
attachGridKeyboard(warGrid.view!.gridElement, {
  getBounds: () => ({ rowCount: ids().length, colCount: 4 }),
  scrollToRow: (row) => warGrid.scrollToRow(row),
  onAction: (action, from) => {
    const id = ids()[from.row];
    if (action === 'selectAll') selection.toggleScope(ids());
    else if (id) selection.toggle(id, 'keyboard');
  },
  onMove: (cell, _from, event) => event.shiftKey && extend(cell.row),
});
extend = (row) => {
  const id = ids()[row];
  if (id) selection.extendTo(id, ids());
};
`;

export default {
  featureId: 'GRID-A11-F14',
  title: 'Keyboard-driven row selection',
  description:
    'Lets users select rows with the keyboard alone. Space toggles the focused row, Shift+Arrow extends the selection from the anchor, Ctrl+A selects all within scope, and Escape optionally clears. This gives full keyboard parity with mouse selection.',
  expectedBehavior:
    'Space toggles the row, Shift+Arrow extends, Ctrl+A selects everything.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Event',
      name: 'onAction',
      description: 'toggleRow (Space) and selectAll (Ctrl+A).',
    },
    { kind: 'Method', name: 'extendTo', description: 'Range from the anchor.' },
  ],
  sources: gridSources(snippet),
  render(target) {
    let extend = (_row: number) => {};
    const { selection, ids } = mountSelectDemo(target, {
      keyboard: {
        onMove: (cell, _from, event) => event.shiftKey && extend(cell.row),
      },
    });
    extend = (row) => {
      const id = ids()[row];
      if (id) selection.extendTo(id, ids());
    };
  },
} satisfies Example;

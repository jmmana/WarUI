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
const panel = target.appendChild(document.createElement('div'));
const addOutput = (label: string, initial = '', _title?: string) => {
  const result = panel.appendChild(document.createElement('output'));
  result.setAttribute('aria-label', label);
  result.value = initial;
  return result;
};
let at = (_: string) => {};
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
target.append(warGrid, panel);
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
  onMove: (cell) => at(cell.row < 0 ? 'header' : \`row \${cell.row + 1}\`),
});
const where = addOutput('Focus', 'Focus a cell and press ArrowUp');
at = (text) => (where.textContent = text);
`;

export default {
  featureId: 'GRID-A11-F17',
  title: 'Header and filter row keyboard navigation',
  description:
    'Includes header cells, and an optional filter row, in the arrow-key navigation space. Users can sort with Enter, open column menus with a shortcut, and move into filter inputs. Headers are part of the grid structure, so they must be reachable without a mouse.',
  expectedBehavior:
    'ArrowUp from the first row reaches the header, where Enter sorts and arrows move.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'minRow',
      description: '-1 includes the header row in arrow navigation.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let at = (_: string) => {};
    const { demo } = mountSelectDemo(target, {
      keyboard: {
        onMove: (cell) => at(cell.row < 0 ? 'header' : `row ${cell.row + 1}`),
      },
    });
    const where = demo.output('Focus', 'Focus a cell and press ArrowUp');
    at = (text) => (where.textContent = text);
  },
} satisfies Example;

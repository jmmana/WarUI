import type { Example } from '../../lib/examples.js';
import { pageRows } from './_demo/page-demo.js';
import { mountSelectDemo } from './_demo/select-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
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
const toolbar = target.appendChild(document.createElement('div'));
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
const locked = (id: string) => (pageRows[Number(id) - 1]?.amount ?? 0) > 700;
const selection = createKitSelection({
  isRowSelectable: (id) => !locked(id),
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
  rowClass: (row) => (row.amount > 700 ? 'row-halted' : undefined),
};
target.append(warGrid);
const ids = (): string[] =>
  warGrid.api!.getVisibleRows().map((row: any) => String(row.id));
addButton('Select all', () => selection.toggleScope(ids()));
`;

export default {
  featureId: 'GRID-A11-F06',
  title: 'Disabled and non-selectable rows',
  description:
    'A predicate marks individual rows as non-selectable, for example locked or archived records. These rows are skipped by click, range, select-all and API selection, and are visually indicated. Optionally, they can stay focusable for reading.',
  expectedBehavior:
    'Locked rows (amount above 700) look disabled and are skipped by clicks and Select all.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'isRowSelectable',
      description: 'Rows that return false can never be selected.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const locked = (id: string) =>
      (pageRows[Number(id) - 1]?.amount ?? 0) > 700;
    const { selection, ids, demo } = mountSelectDemo(target, {
      selection: { isRowSelectable: (id) => !locked(id) },
      view: {
        rowClass: (row) => (row.amount > 700 ? 'row-halted' : undefined),
      },
    });
    demo.button('Select all', () => selection.toggleScope(ids()));
  },
} satisfies Example;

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
const toolbar = target.appendChild(document.createElement('div'));
const addField = (label: string, control: HTMLElement) => {
  const wrapper = toolbar.appendChild(document.createElement('label'));
  wrapper.append(label + ' ', control);
  return control;
};
const addSelect = (
  label: string,
  choices: readonly (readonly [string, string])[],
  onChange: (value: string) => void,
  initial?: string,
) => {
  const list = document.createElement('select');
  for (const [value, text] of choices)
    list.appendChild(
      Object.assign(document.createElement('option'), {
        value,
        textContent: text,
      }),
    );
  if (initial !== undefined) list.value = initial;
  list.addEventListener('change', () => onChange(list.value));
  addField(label, list);
  return list;
};
let tab: 'exit' | 'cells' | 'row' = 'cells';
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
  tabBehaviour: () => tab,
});
addSelect(
  'Tab key',
  [
    ['cells', 'Move between cells'],
    ['row', 'Stay in row'],
    ['exit', 'Leave the grid'],
  ],
  (value) => (tab = value as 'exit'),
);
`;

export default {
  featureId: 'GRID-A11-F13',
  title: 'Configurable Tab key behaviour',
  description:
    'Controls whether Tab leaves the grid (the ARIA default) or moves between cells, as in a spreadsheet. A third mode moves only between editable or interactive cells. Different apps need different conventions, and the choice is documented explicitly.',
  expectedBehavior:
    'Tab leaves the grid, walks every cell, or stops at the end of the row.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'tabBehaviour',
      description: 'exit, cells or row.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let tab: 'exit' | 'cells' | 'row' = 'cells';
    const { demo } = mountSelectDemo(target, {
      keyboard: { tabBehaviour: () => tab },
    });
    demo.select(
      'Tab key',
      [
        ['cells', 'Move between cells'],
        ['row', 'Stay in row'],
        ['exit', 'Leave the grid'],
      ],
      (value) => (tab = value as 'exit'),
    );
  },
} satisfies Example;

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
let policy: 'preserve' | 'drop-hidden' = 'preserve';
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
addSelect(
  'Hidden rows',
  [
    ['preserve', 'Keep selected'],
    ['drop-hidden', 'Deselect'],
  ],
  (value) => (policy = value as 'preserve'),
);
addButton('Select 1 to 4', () => selection.set(['1', '2', '3', '4']));
addButton('Only Ana', () => {
  warGrid.api?.setRows(pageRows.filter((row) => row.owner === 'Ana'));
  selection.reconcile(ids(), policy);
});
addButton('Show all', () => warGrid.api?.setRows(pageRows));
`;

export default {
  featureId: 'GRID-A11-F20',
  title: 'Selection preserved across filtering and sorting',
  description:
    'Selected rows stay selected when they are hidden by a filter or reordered by a sort. A policy decides whether hidden selected rows still count for bulk actions. The UI tells the user when some selected rows are hidden, so they are not surprised by actions on rows they cannot see.',
  expectedBehavior:
    'Filtering keeps or drops the hidden selection according to the policy; sorting never loses it.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'reconcile',
      description: 'preserve keeps hidden rows selected',
    },
    { kind: 'Option', name: 'drop-hidden removes them.', description: '' },
  ],
  sources: gridSources(snippet),
  render(target) {
    let policy: 'preserve' | 'drop-hidden' = 'preserve';
    const { grid, selection, ids, demo } = mountSelectDemo(target);
    demo.select(
      'Hidden rows',
      [
        ['preserve', 'Keep selected'],
        ['drop-hidden', 'Deselect'],
      ],
      (value) => (policy = value as 'preserve'),
    );
    demo.button('Select 1 to 4', () => selection.set(['1', '2', '3', '4']));
    demo.button('Only Ana', () => {
      grid.setRows(pageRows.filter((row) => row.owner === 'Ana'));
      selection.reconcile(ids(), policy);
    });
    demo.button('Show all', () => grid.setRows(pageRows));
  },
} satisfies Example;

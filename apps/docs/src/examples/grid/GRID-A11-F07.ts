import type { Example } from '../../lib/examples.js';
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
const panel = target.appendChild(document.createElement('div'));
const addOutput = (label: string, initial = '', _title?: string) => {
  const result = panel.appendChild(document.createElement('output'));
  result.setAttribute('aria-label', label);
  result.value = initial;
  return result;
};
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
let show = () => {};
const selection = createKitSelection({
  onSelectionChanged: () => {
    show();
    warGrid.refresh();
  },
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
const list = addOutput('Selected ids', 'none');
show = () =>
  (list.textContent = selection.getSelectedIds().join(', ') || 'none');
addButton('Select 1, 2, 3', () => selection.set(['1', '2', '3']));
addButton('Toggle 2', () => selection.toggle('2'));
addButton('Clear', () => selection.clear());
`;

export default {
  featureId: 'GRID-A11-F07',
  title: 'Programmatic selection API',
  description:
    "Exposes imperative methods to read and change the selection from application code. This supports external controls, deep links, and syncing the selection with other UI. All methods respect the selectability rules and emit change events with an 'api' source.",
  expectedBehavior: 'The buttons change the selection and the list shows it.',
  status: 'experimental',
  controls: [],
  api: [
    { kind: 'Method', name: 'set', description: 'Replaces the selection.' },
    { kind: 'Method', name: 'toggle', description: 'Flips one row.' },
    { kind: 'Method', name: 'clear', description: 'Empties it.' },
    { kind: 'Method', name: 'getSelectedIds', description: 'Reads it.' },
  ],
  sources: gridSources(snippet),
  render(target) {
    let show = () => {};
    const { selection, demo } = mountSelectDemo(target, {
      selection: { onSelectionChanged: () => show() },
    });
    const list = demo.output('Selected ids', 'none');
    show = () =>
      (list.textContent = selection.getSelectedIds().join(', ') || 'none');
    demo.button('Select 1, 2, 3', () => selection.set(['1', '2', '3']));
    demo.button('Toggle 2', () => selection.toggle('2'));
    demo.button('Clear', () => selection.clear());
  },
} satisfies Example;

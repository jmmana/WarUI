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
let say = (_: string) => {};
const selection = createKitSelection({
  announce: (message) => say(message),
  onSelectionChanging: (change) => change.next.length <= 5,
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
});
const region = addOutput('Announcement', 'Select rows');
say = (message) => (region.textContent = message);
addButton('Select 3', () => selection.set(['1', '2', '3']));
addButton('Select 8', () =>
  selection.set(['1', '2', '3', '4', '5', '6', '7', '8']),
);
`;

export default {
  featureId: 'GRID-A11-F25',
  title: 'Screen reader announcements for selection and navigation',
  description:
    'A built-in polite live region announces selection changes, range results, page changes and vetoed actions, using customizable and localizable message templates. Announcements are throttled to avoid noise. This gives non-visual users confirmation that visual users get from highlighting.',
  expectedBehavior: 'Selecting, clearing and refused changes are announced.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'announce',
      description:
        'Receives selection and veto messages for a polite live region.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let say = (_: string) => {};
    const { selection, demo } = mountSelectDemo(target, {
      keyboard: true,
      selection: {
        announce: (message) => say(message),
        onSelectionChanging: (change) => change.next.length <= 5,
      },
    });
    const region = demo.output('Announcement', 'Select rows');
    say = (message) => (region.textContent = message);
    demo.button('Select 3', () => selection.set(['1', '2', '3']));
    demo.button('Select 8', () =>
      selection.set(['1', '2', '3', '4', '5', '6', '7', '8']),
    );
  },
} satisfies Example;

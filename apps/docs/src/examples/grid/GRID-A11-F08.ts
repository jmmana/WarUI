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
const addLog = (label = 'Event log', _title?: string) => {
  const list = panel.appendChild(document.createElement('ol'));
  list.setAttribute('aria-label', label);
  return {
    element: list,
    add: (message: string) =>
      (list.appendChild(document.createElement('li')).textContent = message),
    clear: () => list.replaceChildren(),
    get size() {
      return list.children.length;
    },
  };
};
const toolbar = target.appendChild(document.createElement('div'));
const addField = (label: string, control: HTMLElement) => {
  const wrapper = toolbar.appendChild(document.createElement('label'));
  wrapper.append(label + ' ', control);
  return control;
};
const addToggle = (
  label: string,
  checked: boolean,
  onChange: (checked: boolean) => void,
) => {
  const box = document.createElement('input');
  box.type = 'checkbox';
  box.checked = checked;
  box.addEventListener('input', () => onChange(box.checked));
  addField(label, box);
  return box;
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
let limit = true;
let log = (_: string) => {};
const selection = createKitSelection({
  onSelectionChanging: (change) => {
    if (!limit || change.next.length <= 3) return true;
    log(\`vetoed \${change.next.length} rows\`);
    return false;
  },
  onSelectionChanged: (change) => {
    log(
      \`+\${change.added.join(',') || '-'} -\${change.removed.join(',') || '-'}\`,
    );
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
const events = addLog('Selection events');
log = (message) => events.add(message);
addToggle('Limit to 3', true, (on) => (limit = on));
addButton('Select all', () => selection.toggleScope(ids()));
`;

export default {
  featureId: 'GRID-A11-F08',
  title: 'Selection events and cancellable changes',
  description:
    'Emits a before-change event that can veto or modify a pending selection change, and an after-change event with a diff. The source (click, keyboard, api, selectAll, reload) is included. This lets applications enforce limits, such as a maximum of 5 selected rows, and track analytics locally.',
  expectedBehavior:
    'Selections above 3 rows are refused while the limit is on; every change is logged.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Event',
      name: 'onSelectionChanging',
      description: 'Return false to veto or a list to replace.',
    },
    {
      kind: 'Event',
      name: 'onSelectionChanged',
      description: 'Reports added and removed ids.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let limit = true;
    let log = (_: string) => {};
    const { selection, ids, demo } = mountSelectDemo(target, {
      selection: {
        onSelectionChanging: (change) => {
          if (!limit || change.next.length <= 3) return true;
          log(`vetoed ${change.next.length} rows`);
          return false;
        },
        onSelectionChanged: (change) =>
          log(
            `+${change.added.join(',') || '-'} -${change.removed.join(',') || '-'}`,
          ),
      },
    });
    const events = demo.log('Selection events');
    log = (message) => events.add(message);
    demo.toggle('Limit to 3', true, (on) => (limit = on));
    demo.button('Select all', () => selection.toggleScope(ids()));
  },
} satisfies Example;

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
let skip = false;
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
  keyBindings: { j: 'down', k: 'up', PageDown: null },
  onNavigate: (next) =>
    skip && next.col === 0 ? { row: next.row, col: 1 } : next,
});
addToggle('Skip first column', false, (on) => (skip = on));
`;

export default {
  featureId: 'GRID-A11-F26',
  title: 'Custom key bindings and navigation hooks',
  description:
    "Lets applications remap, disable or extend the grid's keyboard shortcuts, and intercept navigation to customize the next focus target. A built-in help dialog lists the effective key map. This supports domain-specific workflows without forking the grid's keyboard logic.",
  expectedBehavior:
    'j and k move like arrows, PageDown is disabled and column 1 is skipped when the hook is on.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'keyBindings',
      description: 'Remap or disable (null) any chord.',
    },
    {
      kind: 'Event',
      name: 'onNavigate',
      description: 'Override or cancel a move.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let skip = false;
    const { demo } = mountSelectDemo(target, {
      keyboard: {
        keyBindings: { j: 'down', k: 'up', PageDown: null },
        onNavigate: (next) =>
          skip && next.col === 0 ? { row: next.row, col: 1 } : next,
      },
    });
    demo.toggle('Skip first column', false, (on) => (skip = on));
  },
} satisfies Example;

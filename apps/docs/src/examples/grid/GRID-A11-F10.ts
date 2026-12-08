import type { Example } from '../../lib/examples.js';
import { mountSelectDemo } from './_demo/select-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  attachGridKeyboard,
  createKitSelection,
  defineWarGrid,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const pageRows = Array.from({ length: 500 }, (_, i) => ({
  id: i + 1,
  subject: \`Ticket \${i + 1}\`,
  owner: ['Ana', 'Ben', 'Cleo', 'Dev'][(i * 7) % 4]!,
  amount: (i * 7919) % 900,
}));
const pageColumns = [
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
let rtl = false;
let at = (_: string) => {};
const selection = createKitSelection({
  onSelectionChanged: () => warGrid.refresh(),
});
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
Object.assign(warGrid, {
  label: 'Tickets',
  rowData: pageRows,
  columns: pageColumns,
  gridOptions: {
    getRowId: (row: any) => row.id,
    defaultColDef: { sortable: true },
  },
  selectionMode: 'multiple',
  viewOptions: {
    isRowSelected: (id) => selection.isSelected(id),
    onRowActivate: (id, _row, event) => {
      if (event.shiftKey) selection.extendTo(id, ids());
      else if (event.ctrlKey || event.metaKey || event.type === 'keydown')
        selection.toggle(id, 'ui');
      else selection.set([id], 'ui');
    },
  },
});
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
  ...{
    getBounds: () => ({ rowCount: ids().length, colCount: 4, rtl }),
    onMove: (cell) => at(\`row \${cell.row + 1}, column \${cell.col + 1}\`),
  },
});
const where = addOutput('Focused cell', 'Focus a cell');
at = (text) => (where.textContent = text);
addToggle('Right to left', false, (on) => {
  rtl = on;
  warGrid.view!.gridElement.dir = on ? 'rtl' : 'ltr';
});
`;

export default {
  featureId: 'GRID-A11-F10',
  title: 'Arrow key cell navigation',
  description:
    'The arrow keys move the focus one cell at a time, with RTL-aware horizontal movement. The focused cell scrolls into view. Movement stops at the edges unless wrap is enabled. This is the core of keyboard grid usability.',
  expectedBehavior:
    'Arrows move one cell, following the reading direction, and the cell scrolls into view.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'attachGridKeyboard',
      description: 'Keyboard navigation over the rendered grid.',
    },
    { kind: 'Option', name: 'rtl', description: 'Mirrors left and right.' },
  ],
  sources: gridSources(snippet),
  render(target) {
    let rtl = false;
    let at = (_: string) => {};
    const { ids, demo } = mountSelectDemo(target, {
      keyboard: {
        getBounds: () => ({ rowCount: ids().length, colCount: 4, rtl }),
        onMove: (cell) => at(`row ${cell.row + 1}, column ${cell.col + 1}`),
      },
    });
    const where = demo.output('Focused cell', 'Focus a cell');
    at = (text) => (where.textContent = text);
    demo.toggle('Right to left', false, (on) => {
      rtl = on;
      demo.view.gridElement.dir = on ? 'rtl' : 'ltr';
    });
  },
} satisfies Example;

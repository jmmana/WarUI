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
let step = 10;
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
    getBounds: () => ({
      rowCount: ids().length,
      colCount: 4,
      pageSize: step,
    }),
    onMove: (cell) => at(\`row \${cell.row + 1}\`),
  },
});
const where = addOutput('Focused row', 'Focus a cell');
at = (text) => (where.textContent = text);
addSelect(
  'Page step',
  [
    ['10', '10 rows'],
    ['25', '25 rows'],
  ],
  (value) => (step = Number(value)),
);
`;

export default {
  featureId: 'GRID-A11-F12',
  title: 'PageUp/PageDown navigation',
  description:
    'PageUp and PageDown move the focus by one viewport of rows while keeping the column. Optionally, they can change the grid page when pagination is active. This gives a middle-sized jump between arrow keys and Ctrl+Home/End.',
  expectedBehavior:
    'PageDown and PageUp move by the chosen number of rows and keep the column.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'pageSize',
      description: 'Rows moved by PageUp and PageDown.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let step = 10;
    let at = (_: string) => {};
    const { ids, demo } = mountSelectDemo(target, {
      keyboard: {
        getBounds: () => ({
          rowCount: ids().length,
          colCount: 4,
          pageSize: step,
        }),
        onMove: (cell) => at(`row ${cell.row + 1}`),
      },
    });
    const where = demo.output('Focused row', 'Focus a cell');
    at = (text) => (where.textContent = text);
    demo.select(
      'Page step',
      [
        ['10', '10 rows'],
        ['25', '25 rows'],
      ],
      (value) => (step = Number(value)),
    );
  },
} satisfies Example;

import { createRowHeights } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows } from './_demo/page-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createRowHeights,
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
let tall = true;
const heights = createRowHeights<(typeof pageRows)[number]>({
  getRowId: (row) => row.id,
  rowHeight: 34,
  getRowHeight: (row) => (tall && row.amount > 600 ? 60 : undefined),
});
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Tickets';
warGrid.rowData = pageRows;
warGrid.columns = pageColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
warGrid.viewOptions = {
  rowHeight: (row) => heights.getRowHeight(row),
};
target.append(warGrid);
addToggle('Tall rows above 600', true, (on) => {
  tall = on;
  warGrid.refresh();
});
`;

export default {
  featureId: 'GRID-A19-F08',
  title: 'Fixed and per-row row heights',
  description:
    'Supports a global fixed row height and a per-row callback that returns a height for each row. Density settings and content-dependent rows can then coexist without breaking virtualization.',
  expectedBehavior:
    'Rows with large amounts are taller; scrolling stays aligned.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'createRowHeights',
      description: 'Fixed height plus a per-row callback.',
    },
    {
      kind: 'Option',
      name: 'rowHeight',
      description: 'View option that receives each row.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let tall = true;
    const heights = createRowHeights<(typeof pageRows)[number]>({
      getRowId: (row) => row.id,
      rowHeight: 34,
      getRowHeight: (row) => (tall && row.amount > 600 ? 60 : undefined),
    });
    const { demo } = mountPageDemo(target, {
      view: { rowHeight: (row) => heights.getRowHeight(row) },
    });
    demo.toggle('Tall rows above 600', true, (on) => {
      tall = on;
      demo.refresh();
    });
  },
} satisfies Example;

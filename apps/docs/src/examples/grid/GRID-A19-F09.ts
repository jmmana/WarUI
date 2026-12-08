import type { Example } from '../../lib/examples.js';
import { mountPageDemo } from './_demo/page-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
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
const goal = {
  id: 0,
  subject: 'Monthly target',
  owner: 'Team',
  amount: 450,
};
let pinned = true;
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Tickets';
warGrid.rowData = pageRows;
warGrid.columns = pageColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
warGrid.pagination = { paginationPageSize: 50 };
warGrid.viewOptions = {
  pinnedTopRows: () => (pinned ? [goal] : []),
};
target.append(warGrid);
addToggle('Pin target row', true, (on) => {
  pinned = on;
  warGrid.refresh();
});
`;

export default {
  featureId: 'GRID-A19-F09',
  title: 'Pinned top rows',
  description:
    'Keeps one or more rows fixed below the header while the body scrolls and pages change. This is useful for reference rows, targets or a highlighted record that must stay visible.',
  expectedBehavior:
    'The target row stays under the header while scrolling and paging.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'pinnedTopRows',
      description: 'Rows kept under the header.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const goal = {
      id: 0,
      subject: 'Monthly target',
      owner: 'Team',
      amount: 450,
    };
    let pinned = true;
    const { demo } = mountPageDemo(target, {
      paging: { paginationPageSize: 50 },
      view: { pinnedTopRows: () => (pinned ? [goal] : []) },
    });
    demo.toggle('Pin target row', true, (on) => {
      pinned = on;
      demo.refresh();
    });
  },
} satisfies Example;

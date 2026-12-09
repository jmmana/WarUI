import { attachRowDrag } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows } from './_demo/page-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  attachRowDrag,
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
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Tickets';
warGrid.rowData = pageRows.slice(0, 10);
warGrid.columns = pageColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
target.append(warGrid, panel);
const bin = addOutput('Bin', 'Drop rows here');
const card = document.createElement('button');
card.type = 'button';
card.className = 'wgd-btn';
card.draggable = true;
card.textContent = 'New request (drag me)';
card.addEventListener('dragstart', (event) =>
  event.dataTransfer?.setData('text/plain', 'New request'),
);
toolbar.append(card);
const add = (subject: string) =>
  warGrid.api?.setRows([
    { id: Date.now(), subject, owner: 'Inbox', amount: 0 },
    ...warGrid.api!.getVisibleRows(),
  ]);
card.addEventListener('click', () => add('New request'));
attachRowDrag(warGrid.view!.gridElement, {
  onDrop: ({ rowIds, text }) => !rowIds.length && text && add(text),
});
bin.addEventListener('dragover', (event) => event.preventDefault());
bin.addEventListener('drop', (event) => {
  const ids = (event.dataTransfer?.getData('text/plain') ?? '').split(', ');
  warGrid.api?.setRows(
    warGrid
      .api!.getVisibleRows()
      .filter((row) => !ids.includes(String(row.id))),
  );
  bin.textContent = \`Removed \${ids.join(', ')}\`;
});
`;

export default {
  featureId: 'GRID-A19-F23',
  title: 'Drag to and from external drop zones',
  description:
    'Lets rows be dropped onto arbitrary non-grid page elements and accepts external draggable items as new rows. This connects grids to trash bins, folders, calendars or file drops.',
  expectedBehavior:
    'Drag a row onto the bin to remove it; drag the card into the grid to add a row.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'attachRowDrag',
      description:
        'Rows carry plain text for external targets, and external text drops as a new row.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { grid, demo } = mountPageDemo(target, {
      rows: pageRows.slice(0, 10),
    });
    const bin = demo.output('Bin', 'Drop rows here');
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'wgd-btn';
    card.draggable = true;
    card.textContent = 'New request (drag me)';
    card.addEventListener('dragstart', (event) =>
      event.dataTransfer?.setData('text/plain', 'New request'),
    );
    demo.toolbar.append(card);
    const add = (subject: string) =>
      grid.setRows([
        { id: Date.now(), subject, owner: 'Inbox', amount: 0 },
        ...grid.getVisibleRows(),
      ]);
    card.addEventListener('click', () => add('New request'));
    attachRowDrag(demo.view.gridElement, {
      onDrop: ({ rowIds, text }) => !rowIds.length && text && add(text),
    });
    bin.addEventListener('dragover', (event) => event.preventDefault());
    bin.addEventListener('drop', (event) => {
      const ids = (event.dataTransfer?.getData('text/plain') ?? '').split(', ');
      grid.setRows(
        grid.getVisibleRows().filter((row) => !ids.includes(String(row.id))),
      );
      bin.textContent = `Removed ${ids.join(', ')}`;
    });
  },
} satisfies Example;

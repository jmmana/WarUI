import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows } from './_demo/page-demo.js';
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
let source:
  { getVisibleRows(): readonly (typeof pageRows)[number][] } | undefined;
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Tickets';
warGrid.rowData = pageRows;
warGrid.columns = pageColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
warGrid.viewOptions = {
  pinnedBottomRows: () => [
    {
      id: 0,
      subject: 'Total',
      owner: '',
      amount: (source?.getVisibleRows() ?? []).reduce(
        (sum, row) => sum + row.amount,
        0,
      ),
    },
  ],
};
target.append(warGrid);
source = warGrid.api!;
warGrid.refresh();
addButton('Add a row of 1000', () => {
  warGrid.api?.setRows([
    { id: Date.now(), subject: 'New ticket', owner: 'Ana', amount: 1000 },
    ...warGrid.api!.getVisibleRows(),
  ]);
});
`;

export default {
  featureId: 'GRID-A19-F10',
  title: 'Pinned bottom rows for totals',
  description:
    'Pins rows to the bottom of the grid, typically for totals or summaries that recalculate as data changes. Users can see aggregates without scrolling to the end.',
  expectedBehavior:
    'The total row stays at the bottom and follows data changes.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'pinnedBottomRows',
      description: 'Rows kept at the bottom, recomputed on every redraw.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let source:
      { getVisibleRows(): readonly (typeof pageRows)[number][] } | undefined;
    const { grid, demo } = mountPageDemo(target, {
      view: {
        pinnedBottomRows: () => [
          {
            id: 0,
            subject: 'Total',
            owner: '',
            amount: (source?.getVisibleRows() ?? []).reduce(
              (sum, row) => sum + row.amount,
              0,
            ),
          },
        ],
      },
    });
    source = grid;
    demo.refresh();
    demo.button('Add a row of 1000', () => {
      grid.setRows([
        { id: Date.now(), subject: 'New ticket', owner: 'Ana', amount: 1000 },
        ...grid.getVisibleRows(),
      ]);
    });
  },
} satisfies Example;

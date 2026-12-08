import { attachCellInteraction } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageColumns } from './_demo/page-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  attachCellInteraction,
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
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Tickets';
warGrid.rowData = pageRows;
warGrid.columns = [
  ...pageColumns.slice(0, 2),
  { id: 'action', header: 'Action', width: 160 },
];
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
warGrid.selectionMode = 'none';
warGrid.viewOptions = {
  renderCell: (host, row, columnId) => {
    if (columnId !== 'action') return false;
    const button = document.createElement('button');
    button.type = 'button';
    button.tabIndex = -1;
    button.textContent = \`Open \${row.id}\`;
    host.append(button);
    return true;
  },
};
target.append(warGrid, panel);
const mode = addOutput('Mode', 'navigation');
attachCellInteraction(
  warGrid.view!.gridElement,
  (next) => (mode.textContent = next),
);
`;

export default {
  featureId: 'GRID-A11-F18',
  title: 'Interactive cell content mode (Enter/F2 and Escape)',
  description:
    "Cells containing buttons, links, inputs or editors have a navigation mode and an interaction mode. Enter or F2 moves the focus into the cell's widgets, Tab cycles within them, and Escape returns to grid navigation. This avoids conflicts between arrow keys and inner widgets.",
  expectedBehavior:
    'Enter on an action cell focuses its button; Escape returns to the cell.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'attachCellInteraction',
      description: "Enter or F2 enters a cell's controls",
    },
    { kind: 'Option', name: 'Escape leaves.', description: '' },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { demo } = mountPageDemo(target, {
      columns: [
        ...pageColumns.slice(0, 2),
        { id: 'action', header: 'Action', width: 160 },
      ],
      view: {
        selection: 'none',
        renderCell: (host, row, columnId) => {
          if (columnId !== 'action') return false;
          const button = document.createElement('button');
          button.type = 'button';
          button.tabIndex = -1;
          button.textContent = `Open ${row.id}`;
          host.append(button);
          return true;
        },
      },
    });
    const mode = demo.output('Mode', 'navigation');
    attachCellInteraction(
      demo.view.gridElement,
      (next) => (mode.textContent = next),
    );
  },
} satisfies Example;

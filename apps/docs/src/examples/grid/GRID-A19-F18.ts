import { moveRowsById, attachRowDrag } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows } from './_demo/page-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  attachRowDrag,
  defineWarGrid,
  moveRowsById,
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
warGrid.rowData = pageRows.slice(0, 12);
warGrid.columns = pageColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
target.append(warGrid, panel);
const last = addOutput('Last move', 'Drag a row');
attachRowDrag(warGrid.view!.gridElement, {
  onDrop: ({ rowIds, targetId, position }) => {
    if (!targetId) return;
    warGrid.api?.setRows(
      moveRowsById(
        warGrid.api!.getVisibleRows(),
        (row) => row.id,
        rowIds,
        targetId,
        position,
      ),
    );
    last.textContent = \`Moved \${rowIds.join(', ')} \${position} \${targetId}\`;
  },
});
`;

export default {
  featureId: 'GRID-A19-F18',
  title: 'Managed row drag-and-drop reordering',
  description:
    'Lets users reorder rows within a grid by dragging a handle, while the grid updates the row order itself. It suits small client-side lists where the order is meaningful, such as priorities.',
  expectedBehavior: 'Dragging a row onto another moves it there.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'attachRowDrag',
      description: 'Native drag and drop of rendered rows.',
    },
    { kind: 'Method', name: 'moveRowsById', description: 'Reorders the data.' },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { grid, demo } = mountPageDemo(target, {
      rows: pageRows.slice(0, 12),
    });
    const last = demo.output('Last move', 'Drag a row');
    attachRowDrag(demo.view.gridElement, {
      onDrop: ({ rowIds, targetId, position }) => {
        if (!targetId) return;
        grid.setRows(
          moveRowsById(
            grid.getVisibleRows(),
            (row) => row.id,
            rowIds,
            targetId,
            position,
          ),
        );
        last.textContent = `Moved ${rowIds.join(', ')} ${position} ${targetId}`;
      },
    });
  },
} satisfies Example;

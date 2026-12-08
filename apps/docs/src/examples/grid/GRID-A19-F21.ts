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
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Tickets';
warGrid.rowData = pageRows.slice(0, 15);
warGrid.columns = pageColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
target.append(warGrid);
const dragIds = (id: string) => {
  const state = warGrid.api!.getSelection();
  return state.inclusive && state.ids.includes(id) ? [...state.ids] : [id];
};
const move = (
  ids: readonly string[],
  targetId: string,
  position: 'before' | 'after',
) =>
  warGrid.api?.setRows(
    moveRowsById(
      warGrid.api!.getVisibleRows(),
      (row) => row.id,
      ids,
      targetId,
      position,
    ),
  );
attachRowDrag(warGrid.view!.gridElement, {
  getDragIds: dragIds,
  onDrop: ({ rowIds, targetId, position }) =>
    targetId && move(rowIds, targetId, position),
});
addButton('Select 2 and 3, move to end', () => {
  warGrid.api!.setSelection(['2', '3']);
  move(dragIds('2'), String(warGrid.api!.getVisibleRows().at(-1)?.id), 'after');
});
`;

export default {
  featureId: 'GRID-A19-F21',
  title: 'Multi-row drag',
  description:
    'Drags all selected rows together as one group, keeping their relative order. Bulk reorganisation no longer needs repetitive single-row moves.',
  expectedBehavior:
    'Select several rows and drag one of them: all move together in their order.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'getDragIds',
      description: 'Rows that travel with the dragged one.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { grid, demo } = mountPageDemo(target, {
      rows: pageRows.slice(0, 15),
    });
    const dragIds = (id: string) => {
      const state = grid.getSelection();
      return state.inclusive && state.ids.includes(id) ? [...state.ids] : [id];
    };
    const move = (
      ids: readonly string[],
      targetId: string,
      position: 'before' | 'after',
    ) =>
      grid.setRows(
        moveRowsById(
          grid.getVisibleRows(),
          (row) => row.id,
          ids,
          targetId,
          position,
        ),
      );
    attachRowDrag(demo.view.gridElement, {
      getDragIds: dragIds,
      onDrop: ({ rowIds, targetId, position }) =>
        targetId && move(rowIds, targetId, position),
    });
    demo.button('Select 2 and 3, move to end', () => {
      grid.setSelection(['2', '3']);
      move(dragIds('2'), String(grid.getVisibleRows().at(-1)?.id), 'after');
    });
  },
} satisfies Example;

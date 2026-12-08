import { createKeyboardRowMover } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows } from './_demo/page-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createKeyboardRowMover,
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
warGrid.rowData = pageRows.slice(0, 12);
warGrid.columns = pageColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
warGrid.selectionMode = 'none';
target.append(warGrid, panel);
const said = addOutput('Announcement', 'Focus a row and press Space');
const mover = createKeyboardRowMover({
  getOrder: () => warGrid.api!.getVisibleRows().map((row) => String(row.id)),
  setOrder: (order) =>
    warGrid.api?.setRows(order.map((id) => pageRows[Number(id) - 1]!)),
  announce: (message) => (said.textContent = message),
});
warGrid.view!.gridElement.addEventListener(
  'keydown',
  (event) => {
    const id =
      mover.getHeld() ??
      (event.target as Element).closest<HTMLElement>('[data-row-id]')?.dataset
        .rowId;
    if (id && mover.handleKey(event.key, id)) {
      event.preventDefault();
      event.stopPropagation();
    }
  },
  true,
);
`;

export default {
  featureId: 'GRID-A19-F19',
  title: 'Keyboard and screen-reader row reordering',
  description:
    'Provides a fully keyboard-operable alternative to drag-and-drop for moving rows, with announcements at each step. This meets WCAG 2.5.7 (dragging movements) and makes reordering usable for everyone.',
  expectedBehavior:
    'On a focused cell press Space, the arrows and Space again; every step is announced.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'createKeyboardRowMover',
      description: 'Space picks up and drops, arrows move, Escape cancels.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { grid, demo } = mountPageDemo(target, {
      rows: pageRows.slice(0, 12),
      view: { selection: 'none' },
    });
    const said = demo.output('Announcement', 'Focus a row and press Space');
    const mover = createKeyboardRowMover({
      getOrder: () => grid.getVisibleRows().map((row) => String(row.id)),
      setOrder: (order) =>
        grid.setRows(order.map((id) => pageRows[Number(id) - 1]!)),
      announce: (message) => (said.textContent = message),
    });
    demo.view.gridElement.addEventListener(
      'keydown',
      (event) => {
        const id =
          mover.getHeld() ??
          (event.target as Element).closest<HTMLElement>('[data-row-id]')
            ?.dataset.rowId;
        if (id && mover.handleKey(event.key, id)) {
          event.preventDefault();
          event.stopPropagation();
        }
      },
      true,
    );
  },
} satisfies Example;

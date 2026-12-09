import { attachRowDrag } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows } from './_demo/page-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  attachRowDrag,
  defineWarGrid,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const columns = [
  { id: 'id', header: 'Id', field: 'id', width: 80 },
  { id: 'subject', header: 'Subject', field: 'subject', width: 220 },
];
const tickets = Array.from({ length: 12 }, (_, i) => ({ id: i + 1, subject: \`Ticket \${i + 1}\` }));
const mount = (label: string, rows: typeof tickets) => {
  const element = document.createElement('war-grid') as WarGridElement<any>;
  element.label = label;
  element.height = 220;
  element.rowData = rows;
  element.columns = columns;
  element.gridOptions = { getRowId: (row: any) => row.id };
  target.append(element);
  return element;
};
const available = mount('Available', tickets.slice(0, 10));
const assigned = mount('Assigned', tickets.slice(10));
const transfer = (from: typeof available, to: typeof available, ids: readonly string[]) => {
  const rows = from.api!.getVisibleRows();
  const moving = rows.filter((row) => ids.includes(String(row.id)));
  if (!moving.length) return;
  from.rowData = rows.filter((row) => !moving.includes(row));
  to.rowData = [...to.api!.getVisibleRows(), ...moving];
};
attachRowDrag(available.view!.gridElement, { onDrop: ({ rowIds }) => transfer(assigned, available, rowIds) });
attachRowDrag(assigned.view!.gridElement, { onDrop: ({ rowIds }) => transfer(available, assigned, rowIds) });
const assign = target.appendChild(document.createElement('button'));
assign.type = 'button';
assign.textContent = 'Assign first';
assign.addEventListener('click', () => transfer(available, assigned, [String(available.api!.getVisibleRows()[0]?.id)]));
`;

export default {
  featureId: 'GRID-A19-F22',
  title: 'Drag rows between grids',
  description:
    'Moves or copies rows from one grid to another by drag-and-drop, with configurable drop zones and transformation hooks. Assignment UIs such as available/selected lists can be built this way.',
  expectedBehavior:
    'Rows dragged from Available land in Assigned and leave the source.',
  status: 'experimental',
  controls: [],
  api: [
    { kind: 'Method', name: 'attachRowDrag', description: 'One per grid' },
    {
      kind: 'Option',
      name: 'a drop on the other grid moves the rows.',
      description: '',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const available = mountPageDemo(target, {
      rows: pageRows.slice(0, 10),
      view: { label: 'Available', height: 220 },
    });
    const assigned = mountPageDemo(target, {
      rows: pageRows.slice(10, 12),
      view: { label: 'Assigned', height: 220 },
    });
    const transfer = (
      from: typeof available,
      to: typeof available,
      ids: readonly string[],
    ) => {
      const moving = from.grid
        .getVisibleRows()
        .filter((row) => ids.includes(String(row.id)));
      if (!moving.length) return;
      from.grid.setRows(
        from.grid.getVisibleRows().filter((row) => !moving.includes(row)),
      );
      to.grid.setRows([...to.grid.getVisibleRows(), ...moving]);
    };
    attachRowDrag(available.demo.view.gridElement, {
      onDrop: ({ rowIds }) => transfer(assigned, available, rowIds),
    });
    attachRowDrag(assigned.demo.view.gridElement, {
      onDrop: ({ rowIds }) => transfer(available, assigned, rowIds),
    });
    available.demo.button('Assign first', () =>
      transfer(available, assigned, [
        String(available.grid.getVisibleRows()[0]?.id),
      ]),
    );
  },
} satisfies Example;

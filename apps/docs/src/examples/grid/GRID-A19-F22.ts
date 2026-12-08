import { attachRowDrag } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows } from './_demo/page-demo.js';

const source =
  "const available = mountPageDemo(target, { rows: pageRows.slice(0, 10), view: { label: 'Available', height: 220 } });\nconst assigned = mountPageDemo(target, { rows: pageRows.slice(10, 12), view: { label: 'Assigned', height: 220 } });\nconst transfer = (from: typeof available, to: typeof available, ids: readonly string[]) => {\n  const moving = from.grid.getVisibleRows().filter((row) => ids.includes(String(row.id)));\n  if (!moving.length) return;\n  from.grid.setRows(from.grid.getVisibleRows().filter((row) => !moving.includes(row)));\n  to.grid.setRows([...to.grid.getVisibleRows(), ...moving]);\n};\nattachRowDrag(available.demo.view.gridElement, { onDrop: ({ rowIds }) => transfer(assigned, available, rowIds) });\nattachRowDrag(assigned.demo.view.gridElement, { onDrop: ({ rowIds }) => transfer(available, assigned, rowIds) });\navailable.demo.button('Assign first', () => transfer(available, assigned, [String(available.grid.getVisibleRows()[0]?.id)]));";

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
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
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

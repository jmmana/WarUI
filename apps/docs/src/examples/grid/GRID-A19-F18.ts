import { moveRowsById, attachRowDrag } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows } from './_demo/page-demo.js';

const source =
  "const { grid, demo } = mountPageDemo(target, { rows: pageRows.slice(0, 12) });\nconst last = demo.output('Last move', 'Drag a row');\nattachRowDrag(demo.view.gridElement, {\n  onDrop: ({ rowIds, targetId, position }) => {\n    if (!targetId) return;\n    grid.setRows(moveRowsById(grid.getVisibleRows(), (row) => row.id, rowIds, targetId, position));\n    last.textContent = `Moved ${rowIds.join(', ')} ${position} ${targetId}`;\n  },\n});";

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
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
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

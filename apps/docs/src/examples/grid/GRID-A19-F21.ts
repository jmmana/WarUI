import { moveRowsById, attachRowDrag } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo, pageRows } from './_demo/page-demo.js';

const source =
  "const { grid, demo } = mountPageDemo(target, { rows: pageRows.slice(0, 15) });\nconst dragIds = (id: string) => {\n  const state = grid.getSelection();\n  return state.inclusive && state.ids.includes(id) ? [...state.ids] : [id];\n};\nconst move = (ids: readonly string[], targetId: string, position: 'before' | 'after') =>\n  grid.setRows(moveRowsById(grid.getVisibleRows(), (row) => row.id, ids, targetId, position));\nattachRowDrag(demo.view.gridElement, {\n  getDragIds: dragIds,\n  onDrop: ({ rowIds, targetId, position }) => targetId && move(rowIds, targetId, position),\n});\ndemo.button('Select 2 and 3, move to end', () => {\n  grid.setSelection(['2', '3']);\n  move(dragIds('2'), String(grid.getVisibleRows().at(-1)?.id), 'after');\n});";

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
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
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

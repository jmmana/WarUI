import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A01-F19',
  title: 'Resizable columns',
  description: 'Drag the end edge of a column, or focus it and use the arrows.',
  expectedBehavior:
    'The line shows the width while dragging and when the resize ends. Double click resets.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'resizableColumns',
      type: 'boolean',
      description: 'Adds the resize handles.',
    },
    {
      kind: 'Property',
      name: 'columns[].resizable',
      type: 'boolean',
      description: 'False removes one handle.',
    },
    {
      kind: 'Method',
      name: 'setColumnWidth(id, width)',
      type: 'void',
      description: 'Kept within minWidth and maxWidth.',
    },
    {
      kind: 'Event',
      name: 'war-column-resize, war-column-resize-end',
      type: '{ columnId, width }',
      description: 'While resizing and once at the end.',
    },
  ],
  sources: workSources(
    "board.resizableColumns = true;\nboard.columnMinWidth = 180;\nboard.columnMaxWidth = 500;\nboard.addEventListener('war-column-resize-end', (event) => console.log(event.detail));",
  ),
  render(target) {
    const board = createWorkBoard(target, {
      resizableColumns: true,
      columnMinWidth: 180,
      columnMaxWidth: 500,
    });
    const log = createLog(target);
    for (const name of ['war-column-resize', 'war-column-resize-end'])
      board.addEventListener(name, (event) => {
        const { columnId, width } = (
          event as CustomEvent<{ columnId: string; width: number }>
        ).detail;
        log(`${name.slice(4)}: ${columnId} ${width}px`);
      });
  },
} satisfies Example;

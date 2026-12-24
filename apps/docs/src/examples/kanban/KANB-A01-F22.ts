import { createWorkBoard, workSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A01-F22',
  title: 'Pinned columns',
  description:
    'Keep the first and last column in view while the others scroll.',
  expectedBehavior:
    'Scroll sideways: To Do stays at the start and Done at the end.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'columns[].pinned',
      type: "'start' | 'end'",
      description: 'Edge the column stays at.',
    },
    {
      kind: 'Method',
      name: 'pinColumn(id, side), unpinColumn(id)',
      type: 'void',
      description: 'Changes the drawing order, not the data.',
    },
    {
      kind: 'Event',
      name: 'war-column-pin-change',
      type: '{ columnId, pinned }',
      description: 'A column was pinned or unpinned.',
    },
  ],
  sources: workSources(
    "board.pinColumn('todo', 'start');\nboard.pinColumn('done', 'end');",
  ),
  render(target) {
    createWorkBoard(target, {
      columnWidth: 300,
      pinnedColumns: { todo: 'start', done: 'end' },
    });
  },
} satisfies Example;

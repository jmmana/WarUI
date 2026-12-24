import { createWorkBoard, workSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A07-F12',
  title: 'Column headers and order',
  description: 'Reach the headers and reorder columns.',
  expectedBehavior:
    'Arrow Up from the first card goes to the column header; arrows move between headers. On a column handle the arrows move the column and Escape puts it back. Done is locked.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'keyboard',
      type: 'KanbanKeyboardOptions',
      description: 'headerFocusable: ArrowUp reaches the column header.',
    },
    {
      kind: 'Property',
      name: 'columns[].locked',
      type: 'boolean',
      description: 'No column moves past a locked one.',
    },
  ],
  sources: workSources(
    "Object.assign(board, { reorderable: true, keyboard: { headerFocusable: true }, columns: [{ id: 'todo', title: 'To Do' }, { id: 'doing', title: 'In Progress' }, { id: 'done', title: 'Done', locked: true }] });",
  ),
  render(target) {
    createWorkBoard(target, {
      reorderable: true,
      keyboard: { headerFocusable: true },
      columns: [
        { id: 'todo', title: 'To Do' },
        { id: 'doing', title: 'In Progress' },
        { id: 'done', title: 'Done', locked: true },
      ],
    });
  },
} satisfies Example;

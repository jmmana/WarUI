import { createWorkBoard, workSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A07-F04',
  title: 'Jump keys',
  description: 'Home, End, Page Up and Page Down.',
  expectedBehavior:
    'Home and End go to the ends of a column, Ctrl+Home and Ctrl+End to the ends of the board, Page Down moves five cards.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'keyboard',
      type: 'KanbanKeyboardOptions',
      description: "pageSize: a number, or 'auto' for the cards in view.",
    },
  ],
  sources: workSources(
    "Object.assign(board, { reorderable: true, cards: Array.from({ length: 30 }, (_, at) => ({ id: `n${at}`, title: `Task ${at + 1}`, columnId: 'todo' })), keyboard: { pageSize: 5 } });",
  ),
  render(target) {
    createWorkBoard(target, {
      reorderable: true,
      cards: Array.from({ length: 30 }, (_, at) => ({
        id: `n${at}`,
        title: `Task ${at + 1}`,
        columnId: 'todo',
      })),
      keyboard: { pageSize: 5 },
    });
  },
} satisfies Example;

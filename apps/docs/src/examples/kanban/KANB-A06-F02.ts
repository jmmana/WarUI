import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A06-F02',
  title: 'Move cards by drag and drop',
  description:
    'Drag cards within and between columns with a mouse, pen or finger.',
  expectedBehavior:
    'Drag a card: a line shows where it will land and the board scrolls near its edges. On touch, press and hold first. Escape cancels.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'reorderable',
      type: 'boolean',
      description: 'Cards and columns can be moved.',
    },
    {
      kind: 'Event',
      name: 'war-card-move',
      type: 'KanbanCardMoveDetail',
      description:
        'Cancelable. Call detail.waitUntil(promise) to roll back when the server says no.',
    },
  ],
  sources: workSources(
    'board.reorderable = true;\nboard.addEventListener("war-card-move", (event) => console.log(event.detail));',
  ),
  render(target) {
    const board = createWorkBoard(target, { reorderable: true });
    const log = createLog(target);
    board.addEventListener('war-card-move', (event) => {
      const { cardIds, toColumnId, index } = (event as CustomEvent).detail;
      log(
        `Moved ${cardIds.join(', ')} to ${toColumnId}, position ${index + 1}`,
      );
    });
  },
} satisfies Example;

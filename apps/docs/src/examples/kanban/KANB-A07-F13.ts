import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A07-F13',
  title: 'Refused moves',
  description: 'Refuse a drop with a reason.',
  expectedBehavior:
    'Move a To Do card to Done with the keyboard: the drop is refused, the card stays lifted and the reason is shown.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'canDrop',
      type: '(drop) => boolean | string',
      description: 'Asked for each target; false or a reason refuses it.',
    },
    {
      kind: 'Event',
      name: 'war-move-blocked',
      type: '{ cardIds, toColumnId, toLaneId, code, message }',
      description: 'A target refused the cards.',
    },
  ],
  sources: workSources(
    "Object.assign(board, { reorderable: true, canDrop: ({ toColumnId }) => toColumnId !== 'done' || 'Review it first' });",
  ),
  render(target) {
    const board = createWorkBoard(target, {
      reorderable: true,
      canDrop: ({ toColumnId }) => toColumnId !== 'done' || 'Review it first',
    });
    const log = createLog(target);
    board.addEventListener('war-move-blocked', (event) => {
      log((event as CustomEvent<{ message: string }>).detail.message);
    });
  },
} satisfies Example;

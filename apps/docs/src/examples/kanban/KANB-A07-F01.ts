import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A07-F01',
  title: 'One tab stop',
  description: 'The whole board is one stop in the page tab order.',
  expectedBehavior:
    'Press Tab into the board, move with the arrows, leave and come back: the same card takes focus.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'keyboard',
      type: 'KanbanKeyboardOptions',
      description: 'navigation: false gives every card its own tab stop.',
    },
    {
      kind: 'Event',
      name: 'war-focus-change',
      type: '{ cardId, columnId, previousCardId }',
      description: 'Another card has focus.',
    },
  ],
  sources: workSources('Object.assign(board, { reorderable: true });'),
  render(target) {
    const board = createWorkBoard(target, { reorderable: true });
    const log = createLog(target);
    board.addEventListener('war-focus-change', (event) => {
      log(JSON.stringify((event as CustomEvent<unknown>).detail));
    });
  },
} satisfies Example;

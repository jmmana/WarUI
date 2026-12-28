import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A07-F26',
  title: 'Server confirmation',
  description: 'A move that fails or takes too long comes back.',
  expectedBehavior:
    'Move a card: the server never answers, so after two seconds the card returns and the reason is read out.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'moveTimeout',
      type: 'number',
      description: 'Milliseconds a change waits for its answer.',
    },
    {
      kind: 'Event',
      name: 'war-move-timeout',
      type: '{ change }',
      description: 'No answer in time.',
    },
  ],
  sources: workSources(
    'Object.assign(board, { reorderable: true, moveTimeout: 2000 });',
  ),
  render(target) {
    const board = createWorkBoard(target, {
      reorderable: true,
      moveTimeout: 2000,
    });
    const log = createLog(target);
    board.addEventListener('war-move-timeout', (event) => {
      log('The server did not answer');
    });
    board.addEventListener('war-card-move', (event) => {
      (
        event as CustomEvent<{ waitUntil(answer: Promise<unknown>): void }>
      ).detail.waitUntil(new Promise(() => {}));
    });
  },
} satisfies Example;

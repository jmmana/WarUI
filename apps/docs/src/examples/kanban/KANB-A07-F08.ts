import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A07-F08',
  title: 'Your own announcements',
  description: 'Say a message to screen readers from your code.',
  expectedBehavior:
    'Press Space on a card and drop it in another column: the page adds its own announcement.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'announce(message)',
      type: '(message: string) => void',
      description: 'Says a message politely.',
    },
  ],
  sources: workSources('Object.assign(board, { reorderable: true });'),
  render(target) {
    const board = createWorkBoard(target, { reorderable: true });
    const log = createLog(target);
    board.addEventListener('war-card-move', (event) => {
      log('Saved');
    });
    board.addEventListener('war-card-move', () => board.announce('Saved'));
  },
} satisfies Example;

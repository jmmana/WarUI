import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import { check, choice } from '../../lib/element-example.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A07-F07',
  title: 'Move cards with the keyboard',
  description: 'Pick a card up, move it with the arrows and drop it.',
  expectedBehavior:
    'Focus a card, press Space, move with the arrow keys and press Space again. Escape puts it back. Each step is announced to screen readers.',
  status: 'experimental',
  controls: [
    check('move', 'Keyboard move', true),
    choice('commit', 'Commit mode', 'on-drop', ['on-drop', 'live']),
  ],
  api: [
    {
      kind: 'Property',
      name: 'reorderable',
      type: 'boolean',
      description:
        'Enables Space to pick up, arrows to move, Space or Enter to drop.',
    },
  ],
  sources: workSources('board.reorderable = true;'),
  render(target, values) {
    const board = createWorkBoard(target, { reorderable: true });
    board.keyboard = {
      keyboardMove: values.move !== false,
      commitMode: values.commit === 'live' ? 'live' : 'on-drop',
    };
    const log = createLog(target);
    for (const name of ['start', 'over', 'end'])
      board.addEventListener(`war-card-drag-${name}`, (event) =>
        log(`${name}: ${JSON.stringify((event as CustomEvent).detail)}`),
      );
  },
} satisfies Example;

import { createWorkBoard, workSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A07-F07',
  title: 'Move cards with the keyboard',
  description: 'Pick a card up, move it with the arrows and drop it.',
  expectedBehavior:
    'Focus a card, press Space, move with the arrow keys and press Space again. Escape puts it back. Each step is announced to screen readers.',
  status: 'experimental',
  controls: [],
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
  render(target) {
    createWorkBoard(target, { reorderable: true });
  },
} satisfies Example;

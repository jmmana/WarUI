import { createWorkBoard, workSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A07-F05',
  title: 'Focus ring',
  description: 'A ring that columns do not cut, with its own tokens.',
  expectedBehavior:
    'Focus a card with the keyboard: a thick ring is drawn inside the card.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'CSS property',
      name: '--war-kanban-focus-ring-color',
      type: 'color',
      description: 'Color of the ring.',
    },
    {
      kind: 'CSS property',
      name: '--war-kanban-focus-ring-width',
      type: 'length',
      description: 'Width of the ring, 2px by default.',
    },
  ],
  sources: workSources('Object.assign(board, { reorderable: true });'),
  render(target) {
    const board = createWorkBoard(target, { reorderable: true });
    board.style.setProperty('--war-kanban-focus-ring-width', '3px');
  },
} satisfies Example;

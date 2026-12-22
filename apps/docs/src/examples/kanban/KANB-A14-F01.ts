import { createWorkBoard, workSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A14-F01',
  title: 'Virtualize long columns',
  description:
    'A column with more than 60 cards mounts only what is near the view.',
  expectedBehavior:
    'A thousand cards scroll smoothly inside their columns, with drag and keyboard moves still working.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'CSS property',
      name: '--war-kanban-column-max-block-size',
      type: 'length',
      description:
        'Height after which a long column scrolls; 32rem by default.',
    },
  ],
  sources: workSources(
    'board.cards = Array.from({ length: 1000 }, (_, index) => ({ id: String(index), title: `Task ${index + 1}`, columnId: ["todo", "doing", "done"][index % 3] }));',
  ),
  render(target) {
    createWorkBoard(target, {
      reorderable: true,
      showColumnCount: true,
      cards: Array.from({ length: 1000 }, (_, index) => ({
        id: String(index),
        title: `Task ${index + 1}`,
        columnId: ['todo', 'doing', 'done'][index % 3]!,
      })),
    });
  },
} satisfies Example;

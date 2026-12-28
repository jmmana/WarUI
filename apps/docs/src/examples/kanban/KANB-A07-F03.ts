import { createWorkBoard, workSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A07-F03',
  title: 'Left and right between columns',
  description: 'Choose which card takes focus in the next column.',
  expectedBehavior:
    'Focus a card and press Arrow Right and Arrow Left: the column returns to the card you left. An empty column takes focus on its placeholder.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'keyboard',
      type: 'KanbanKeyboardOptions',
      description:
        'horizontalTargetStrategy: same-index, nearest-visual or remembered; skipEmptyColumns.',
    },
  ],
  sources: workSources(
    "Object.assign(board, { reorderable: true, keyboard: { horizontalTargetStrategy: 'remembered', skipEmptyColumns: false } });",
  ),
  render(target) {
    createWorkBoard(target, {
      reorderable: true,
      keyboard: {
        horizontalTargetStrategy: 'remembered',
        skipEmptyColumns: false,
      },
    });
  },
} satisfies Example;

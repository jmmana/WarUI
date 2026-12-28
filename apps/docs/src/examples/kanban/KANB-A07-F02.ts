import { createWorkBoard, workSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A07-F02',
  title: 'Up and down in a column',
  description: 'Arrow keys walk the cards of a column.',
  expectedBehavior:
    'Focus a card and press Arrow Down and Arrow Up. At the ends focus wraps because verticalWrap is on.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'keyboard',
      type: 'KanbanKeyboardOptions',
      description: 'verticalWrap goes from the last card to the first.',
    },
  ],
  sources: workSources(
    'Object.assign(board, { reorderable: true, keyboard: { verticalWrap: true } });',
  ),
  render(target) {
    createWorkBoard(target, {
      reorderable: true,
      keyboard: { verticalWrap: true },
    });
  },
} satisfies Example;

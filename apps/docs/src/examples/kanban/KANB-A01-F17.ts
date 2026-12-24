import { createWorkBoard, workSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A01-F17',
  title: 'Right-to-left layout',
  description: 'The board mirrors for right-to-left languages.',
  expectedBehavior:
    'The first column is on the right and the arrows follow the visual direction.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Attribute',
      name: 'dir',
      type: "'ltr' | 'rtl'",
      description: 'Forces the direction; otherwise it is inherited.',
    },
    {
      kind: 'Property',
      name: 'scrollLeft',
      type: 'number',
      description: 'Pixels from the start edge, positive in both directions.',
    },
  ],
  sources: workSources("board.dir = 'rtl';"),
  render(target) {
    const board = createWorkBoard(target, { columnWidth: 360 });
    board.dir = 'rtl';
    board.lang = 'ar';
    board.columns = [
      { id: 'todo', title: 'للتنفيذ' },
      { id: 'doing', title: 'قيد العمل' },
      { id: 'done', title: 'منجز' },
    ];
  },
} satisfies Example;

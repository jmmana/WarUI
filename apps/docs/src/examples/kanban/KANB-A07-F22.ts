import { createWorkBoard, workSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A07-F22',
  title: 'Collapsed columns',
  description: 'Drop into a collapsed column.',
  expectedBehavior:
    'Move a card into the collapsed Done column: it is added at the end and announced.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'collapsedColumnIds',
      type: 'string[]',
      description: 'Columns shown as a rail.',
    },
  ],
  sources: workSources(
    "Object.assign(board, { reorderable: true, collapsible: true, collapsedColumnIds: ['done'] });",
  ),
  render(target) {
    createWorkBoard(target, {
      reorderable: true,
      collapsible: true,
      collapsedColumnIds: ['done'],
    });
  },
} satisfies Example;

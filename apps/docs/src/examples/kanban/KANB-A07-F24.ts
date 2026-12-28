import { createWorkBoard, workSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A07-F24',
  title: 'Grid semantics',
  description: 'Columns as grids for screen readers.',
  expectedBehavior:
    'Each column with cards is a grid of rows, and a selected row says so.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'keyboard',
      type: 'KanbanKeyboardOptions',
      description: "semantics: 'list' or 'grid'.",
    },
  ],
  sources: workSources(
    "Object.assign(board, { reorderable: true, selectionMode: 'multiple', keyboard: { semantics: 'grid' } });",
  ),
  render(target) {
    createWorkBoard(target, {
      reorderable: true,
      selectionMode: 'multiple',
      keyboard: { semantics: 'grid' },
    });
  },
} satisfies Example;

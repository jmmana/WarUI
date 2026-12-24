import { createWorkBoard, workSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A07-F21',
  title: 'Undo the last move',
  description: 'Ctrl+Z puts a card back.',
  expectedBehavior:
    'Move a card with Space and the arrows, then press Ctrl+Z. Only the last five changes are kept.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'undo() / redo()',
      type: '() => boolean',
      description: 'Undoes or redoes a change.',
    },
    {
      kind: 'Property',
      name: 'keyboard',
      type: 'KanbanKeyboardOptions',
      description: 'historyLimit: changes that can be undone.',
    },
  ],
  sources: workSources(
    'Object.assign(board, { reorderable: true, keyboard: { historyLimit: 5 } });',
  ),
  render(target) {
    createWorkBoard(target, {
      reorderable: true,
      keyboard: { historyLimit: 5 },
    });
  },
} satisfies Example;

import { createWorkBoard, workSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A17-F16',
  title: 'Undo and redo changes',
  description: 'Moves, edits, additions and deletions can be undone.',
  expectedBehavior:
    'Move or delete a card, then press Undo, or Ctrl or Cmd with Z. Add Shift to redo.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'undo() / redo()',
      type: 'boolean',
      description: 'Steps the history of changes made on the board.',
    },
    {
      kind: 'Event',
      name: 'war-history-change',
      type: 'KanbanHistoryDetail',
      description: 'Cancelable; save the resulting cards and columns.',
    },
  ],
  sources: workSources(
    'board.reorderable = true;\nboard.editable = true;\ndocument.querySelector("#undo").onclick = () => board.undo();',
  ),
  render(target) {
    for (const [label, action] of [
      ['Undo', 'undo'],
      ['Redo', 'redo'],
    ] as const) {
      const button = target.ownerDocument.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.addEventListener('click', () => board[action]());
      target.append(button);
    }
    const board = createWorkBoard(target, {
      reorderable: true,
      editable: true,
    });
  },
} satisfies Example;

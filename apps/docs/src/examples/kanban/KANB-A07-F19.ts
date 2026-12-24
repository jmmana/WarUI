import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A07-F19',
  title: 'Focus stays on the board',
  description: 'Focus moves to a neighbour when its card goes away.',
  expectedBehavior:
    'Focus a card and press the Delete key: the next card takes focus and the event says why.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'keyboard',
      type: 'KanbanKeyboardOptions',
      description:
        'focusRestoreStrategy: same-index, next, previous or column-header.',
    },
    {
      kind: 'Event',
      name: 'war-focus-restored',
      type: '{ oldId, newId, reason }',
      description: 'The focused card went away.',
    },
  ],
  sources: workSources(
    "Object.assign(board, { reorderable: true, editable: true, keyboard: { focusRestoreStrategy: 'next' } });",
  ),
  render(target) {
    const board = createWorkBoard(target, {
      reorderable: true,
      editable: true,
      keyboard: { focusRestoreStrategy: 'next' },
    });
    const log = createLog(target);
    board.addEventListener('war-focus-restored', (event) => {
      log(JSON.stringify((event as CustomEvent<unknown>).detail));
    });
  },
} satisfies Example;

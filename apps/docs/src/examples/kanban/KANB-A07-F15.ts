import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A07-F15',
  title: 'Select a range',
  description: 'Select cards with the keyboard.',
  expectedBehavior:
    'Ctrl+Space toggles a card, Shift+Arrow extends the selection. In grid semantics rows carry aria-selected.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'selectionMode',
      type: "'multiple'",
      description: 'Lets several cards be selected.',
    },
    {
      kind: 'Event',
      name: 'war-selection-change',
      type: '{ selectedIds }',
      description: 'The selection changed.',
    },
  ],
  sources: workSources(
    "Object.assign(board, { reorderable: true, selectionMode: 'multiple', keyboard: { semantics: 'grid' } });",
  ),
  render(target) {
    const board = createWorkBoard(target, {
      reorderable: true,
      selectionMode: 'multiple',
      keyboard: { semantics: 'grid' },
    });
    const log = createLog(target);
    board.addEventListener('war-selection-change', (event) => {
      log(JSON.stringify((event as CustomEvent<unknown>).detail));
    });
  },
} satisfies Example;

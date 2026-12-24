import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

const cards = Array.from({ length: 10_000 }, (_, at) => ({
  id: `n${at}`,
  title: `Ticket ${at + 1}`,
  columnId: 'todo',
}));

export default {
  featureId: 'KANB-A14-F01',
  title: 'Virtual columns',
  description: 'A column with 10,000 cards mounts only the ones near the view.',
  expectedBehavior:
    'Scroll the first column: the line shows the mounted range, and the scrollbar covers all 10,000 cards.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'virtualization',
      type: '{ cards?: { enabled?: boolean; estimatedCardHeight?: number } }',
      description: 'On for columns with more than 60 cards.',
    },
    {
      kind: 'Event',
      name: 'war-virtual-range-change',
      type: '{ columnId, startIndex, endIndex }',
      description: 'Fired only when the mounted range changes.',
    },
  ],
  sources: workSources(
    "board.cards = Array.from({ length: 10000 }, (_, at) => ({ id: `n${at}`, title: `Ticket ${at + 1}`, columnId: 'todo' }));",
  ),
  render(target) {
    const board = createWorkBoard(target);
    const log = createLog(target);
    board.addEventListener('war-virtual-range-change', (event) => {
      const { startIndex, endIndex } = (
        event as CustomEvent<{ startIndex: number; endIndex: number }>
      ).detail;
      log(`Mounted ${startIndex + 1} to ${endIndex + 1} of ${cards.length}`);
    });
    board.cards = cards;
  },
} satisfies Example;

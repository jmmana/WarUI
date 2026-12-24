import { createWorkBoard, workSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

const longCards = Array.from({ length: 40 }, (_, at) => ({
  id: `l${at}`,
  title: `Task ${at + 1}`,
  columnId: at < 34 ? 'todo' : 'doing',
}));

export default {
  featureId: 'KANB-A01-F12',
  title: 'Sticky column headers',
  description: 'Column headers stay in view while the board scrolls.',
  expectedBehavior: 'Scroll down: the headers stay at the top with a shadow.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'stickyColumnHeaders',
      type: 'boolean',
      description: 'Pins the column headers.',
    },
    {
      kind: 'Property',
      name: 'stickyOffset',
      type: 'number',
      description: 'Pixels from the top of the board.',
    },
  ],
  sources: workSources(
    "board.scrollMode = 'board';\nboard.heightMode = 'fixed';\nboard.height = 320;\nboard.stickyColumnHeaders = true;",
  ),
  render(target) {
    createWorkBoard(target, {
      cards: longCards,
      scrollMode: 'board',
      heightMode: 'fixed',
      height: 320,
      stickyColumnHeaders: true,
    });
  },
} satisfies Example;

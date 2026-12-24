import { createWorkBoard, workSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

const longCards = Array.from({ length: 40 }, (_, at) => ({
  id: `l${at}`,
  title: `Task ${at + 1}`,
  columnId: at < 34 ? 'todo' : 'doing',
}));

export default {
  featureId: 'KANB-A01-F11',
  title: 'Scroll per column or whole board',
  description:
    'Choose whether each column scrolls on its own or the board scrolls as one.',
  expectedBehavior:
    'Only the long column scrolls. Set scrollMode to board and the whole board scrolls instead.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'scrollMode',
      type: "'column' | 'board'",
      description: 'Which element scrolls vertically.',
    },
    {
      kind: 'Property',
      name: 'columns[].scrollTop',
      type: 'number',
      description: 'Scroll position of a column list.',
    },
    {
      kind: 'Event',
      name: 'war-column-scroll',
      type: '{ columnId, scrollTop }',
      description: 'A column list scrolled.',
    },
  ],
  sources: workSources(
    "board.scrollMode = 'column';\nboard.addEventListener('war-column-scroll', (event) => console.log(event.detail));",
  ),
  render(target) {
    createWorkBoard(target, { cards: longCards, scrollMode: 'column' });
  },
} satisfies Example;

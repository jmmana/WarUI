import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import { check, choice } from '../../lib/element-example.js';
import type { Example } from '../../lib/examples.js';

const titles = [
  'Backlog',
  'Ready',
  'Design',
  'To Do',
  'In Progress',
  'Review',
  'Testing',
  'Staging',
  'Release',
  'Docs',
  'Blocked',
  'Done',
];
const columns = titles.map((title, at) => ({ id: `c${at}`, title }));
const cards = ['Fix login bug', 'Draft the notes', 'Plan the flow'].map(
  (title, at) => ({ id: `k${at}`, title, columnId: 'c3' }),
);

export default {
  featureId: 'KANB-A07-F10',
  title: 'Move to column menu',
  description: 'Move a card in one step, without crossing every column.',
  expectedBehavior:
    'Shift+F10, the context menu key or the button of a card opens the menu. Choosing a column moves the card and keeps focus on it; Escape closes the menu.',
  status: 'experimental',
  controls: [
    choice('insert', 'Insert position', 'bottom', ['top', 'bottom']),
    check('current', 'Include the current column, disabled', true),
    check('custom', 'Add an item of your own'),
  ],
  api: [
    {
      kind: 'Property',
      name: 'keyboard.moveMenu',
      type: '{ button, insertPosition, includeCurrent, items }',
      description:
        'The button on each card and what the menu offers. war-card-move carries reason "menu".',
    },
  ],
  sources: workSources(
    "Object.assign(board, { reorderable: true, keyboard: { moveMenu: { button: true, insertPosition: 'top' } } });",
  ),
  render(target, values) {
    const board = createWorkBoard(target, {
      columns,
      cards,
      reorderable: true,
    });
    const log = createLog(target);
    board.keyboard = {
      moveMenu: {
        button: true,
        insertPosition: values.insert === 'top' ? 'top' : 'bottom',
        includeCurrent: values.current !== false,
        ...(values.custom && {
          items: (card, items) => [
            ...items,
            {
              id: 'copy',
              label: 'Copy the title',
              action: () => log(card.title),
            },
          ],
        }),
      },
    };
    board.addEventListener('war-move-menu-open', () => log('Menu opened'));
    board.addEventListener('war-card-move', () => log('Card moved'));
  },
} satisfies Example;

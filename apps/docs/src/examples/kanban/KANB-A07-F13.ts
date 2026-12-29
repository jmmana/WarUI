import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import { check, choice } from '../../lib/element-example.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A07-F13',
  title: 'Refused moves',
  description: 'Keyboard moves obey the same limits and rules as dragging.',
  expectedBehavior:
    'The second column is at its limit and Done only takes reviewed work. Move a card with the keyboard: the reason is announced, and the column is either stopped on, where drop is refused, or skipped.',
  status: 'experimental',
  controls: [
    choice('blocked', 'Refused columns', 'stop-and-announce', [
      'stop-and-announce',
      'skip',
    ]),
    check('rules', 'Workflow rules', true),
  ],
  api: [
    {
      kind: 'Property',
      name: 'canDrop',
      type: '(drop) => boolean | string',
      description: 'Asked for each target; false or a reason refuses it.',
    },
    {
      kind: 'Property',
      name: 'keyboard.blockedTargetBehavior',
      type: "'stop-and-announce' | 'skip'",
      default: 'stop-and-announce',
      description: 'What a keyboard move does at a column that refuses.',
    },
    {
      kind: 'Event',
      name: 'war-move-blocked',
      type: '{ cardIds, toColumnId, toLaneId, code, message }',
      description: 'A target refused the cards.',
    },
  ],
  sources: workSources(
    "board.keyboard = { blockedTargetBehavior: 'skip' };\nboard.canDrop = ({ toColumnId }) => toColumnId !== 'done' || 'Review it first';",
  ),
  render(target, values) {
    const board = createWorkBoard(target, { reorderable: true });
    const [, second] = board.columns;
    const count = board.cards.filter((card) => card.columnId === second!.id);
    board.wipMode = 'block';
    board.columns = board.columns.map((column) =>
      column.id === second!.id ? { ...column, limit: count.length } : column,
    );
    if (values.rules !== false)
      board.canDrop = ({ toColumnId }) =>
        toColumnId !== 'done' || 'Review it first';
    board.keyboard = {
      blockedTargetBehavior:
        values.blocked === 'skip' ? 'skip' : 'stop-and-announce',
    };
    const log = createLog(target);
    board.addEventListener('war-move-blocked', (event) => {
      log((event as CustomEvent<{ message: string }>).detail.message);
    });
  },
} satisfies Example;

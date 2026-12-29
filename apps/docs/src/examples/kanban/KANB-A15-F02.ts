import {
  createLog,
  createWorkBoard,
  workCards,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A15-F02',
  title: 'Controlled board',
  description:
    'With onItemsChange and no defaultItems your app owns the cards: the board proposes the next list and draws only what you set back. onBeforeItemMove can refuse a move first.',
  expectedBehavior:
    'A move shows only after the app applies it. With Freeze on the card stays. With the rule on, a card without an assignee cannot enter Done.',
  status: 'experimental',
  controls: [
    { name: 'freeze', label: 'Freeze state', type: 'checkbox', default: false },
    {
      name: 'rule',
      label: 'Reject Done without assignee',
      type: 'checkbox',
      default: true,
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'onItemsChange',
      type: '(items, change) => void',
      description: 'Set board.cards to items to accept the change.',
    },
    {
      kind: 'Property',
      name: 'onBeforeItemMove',
      type: '(move) => boolean | void',
      description:
        'Gets cardIds, fromColumnId, toColumnId and index; false cancels.',
    },
  ],
  sources: workSources(
    'board.onItemsChange = (items) => (board.cards = items);',
  ),
  render(target, values) {
    let log: (line: string) => void = () => {};
    const board = createWorkBoard(target, {
      reorderable: true,
      onItemsChange: (items) => {
        log(values.freeze ? 'Change ignored' : 'Change applied');
        if (!values.freeze) board.cards = items;
      },
      onBeforeItemMove: ({ cardIds, toColumnId }) =>
        !values.rule ||
        toColumnId !== 'done' ||
        cardIds.every(
          (id) => workCards.find((card) => card.id === id)?.assignees?.length,
        ),
    });
    log = createLog(target);
  },
} satisfies Example;

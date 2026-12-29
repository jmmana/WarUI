import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';
import type { KanbanCard } from '@warlockcode/warui';

const columns = [
  { id: 'todo', title: 'To Do' },
  { id: 'done', title: 'Done' },
];

export default {
  featureId: 'KANB-A15-F07',
  title: 'Order by rank',
  description:
    'Cards are drawn by their rank, and a move changes the rank of the moved card only.',
  expectedBehavior:
    'Each move logs one new rank. When no rank fits, the column is renumbered.',
  status: 'experimental',
  controls: [
    {
      name: 'type',
      label: 'Rank type',
      type: 'select',
      default: 'number',
      options: [
        { value: 'number', label: 'Numeric midpoint' },
        { value: 'text', label: 'Text' },
      ],
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'orderMode',
      type: "'index' | 'rank'",
      description:
        'With fieldMap set. Also rankGenerator(before, after) and onRankExhausted(columnId, ranks).',
    },
  ],
  sources: workSources("board.fieldMap = {};\nboard.orderMode = 'rank';"),
  render(target, values) {
    const isText = values.type === 'text';
    const cards = ['Alpha', 'Beta', 'Gamma'].map((title, at) => ({
      id: title,
      title,
      columnId: 'todo',
      rank: isText ? 'bdf'[at]! : at + 1,
    }));
    const board = createWorkBoard(target, {
      columns,
      cards: cards as unknown as KanbanCard[],
      fieldMap: {},
      orderMode: 'rank',
      reorderable: true,
    });
    const log = createLog(target);
    board.onRankExhausted = (columnId, ranks) => {
      log(`Renumbered ${columnId}`);
      board.cards = board.cards.map((card) => {
        const next = ranks.find((entry) => entry.id === card.id);
        return next ? { ...card, rank: next.rank } : card;
      });
    };
    board.addEventListener('war-card-move', () =>
      setTimeout(() => log(JSON.stringify(board.cards))),
    );
  },
} satisfies Example;

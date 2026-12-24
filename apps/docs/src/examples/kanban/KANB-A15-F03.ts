import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';
import type { KanbanCard, KanbanFieldMap } from '@warlockcode/warui';

const columns = [
  { id: 'open', title: 'Open' },
  { id: 'won', title: 'Closed' },
];

const datasets: Record<string, { map: KanbanFieldMap; records: object[] }> = {
  issues: {
    map: { id: 'key', title: 'summary', columnId: 'status', order: 'rank' },
    records: [
      { key: 'WR-1', summary: 'Fix the login', status: 'open', rank: 10 },
      { key: 'WR-2', summary: 'Ship the board', status: 'open', rank: 20 },
      { key: 'WR-3', summary: 'Write the guide', status: 'won', rank: 10 },
    ],
  },
  deals: {
    map: { id: 'dealId', title: 'account', columnId: 'stage', tags: 'topics' },
    records: [
      { dealId: 7, account: 'Northwind', stage: 'open', topics: ['New'] },
      { dealId: 8, account: 'Contoso', stage: 'won', topics: ['Renewal'] },
    ],
  },
};

export default {
  featureId: 'KANB-A15-F03',
  title: 'Field mapping',
  description: 'Bind records of any shape without converting them.',
  expectedBehavior:
    'Moving a card writes the new column into the mapped property; the JSON below keeps its shape and every other property.',
  status: 'experimental',
  controls: [
    {
      name: 'dataset',
      label: 'Dataset',
      type: 'select',
      default: 'issues',
      options: [
        { value: 'issues', label: 'Issue tracker' },
        { value: 'deals', label: 'CRM deals' },
      ],
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'fieldMap',
      type: '{ id, title, columnId, order, description, tags }',
      description:
        'The property of each record that holds each field. A moved card gets a number in `order` between its neighbours.',
    },
  ],
  sources: workSources(
    "board.fieldMap = { id: 'key', title: 'summary', columnId: 'status', order: 'rank' };\nboard.cards = issues;",
  ),
  render(target, values) {
    const { map, records } = datasets[String(values.dataset)]!;
    const board = createWorkBoard(target, {
      columns,
      cards: records as unknown as KanbanCard[],
      fieldMap: map,
      reorderable: true,
    });
    const log = createLog(target);
    const show = (): void => log(JSON.stringify(board.cards));
    board.addEventListener('war-card-move', () => setTimeout(show));
    show();
  },
} satisfies Example;

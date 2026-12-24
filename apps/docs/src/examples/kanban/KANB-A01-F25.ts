import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

const columns = [
  { id: 'todo', title: 'To Do' },
  { id: 'doing', title: 'In Progress' },
  ...Array.from({ length: 118 }, (_, at) => ({
    id: `c${at}`,
    title: `Stage ${at + 3}`,
  })),
];

export default {
  featureId: 'KANB-A01-F25',
  title: 'Column virtualization',
  description: 'A board of 120 columns that draws only those near the view.',
  expectedBehavior:
    'Scrolling keeps few columns in the page; the line counts them.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'virtualizeColumns',
      type: 'boolean',
      description: 'Draws the columns in view, with widths from the options.',
    },
    {
      kind: 'Property',
      name: 'columnOverscan',
      type: 'number',
      description: 'Columns drawn beyond each edge (2).',
    },
    {
      kind: 'Event',
      name: 'war-rendered-columns-change',
      type: '{ columnIds, total }',
      description: 'When other columns are drawn.',
    },
  ],
  sources: workSources(
    'board.columns = Array.from({ length: 120 }, (_, at) => ({ id: `c${at}`, title: `Stage ${at + 1}` }));\nboard.virtualizeColumns = true;',
  ),
  render(target) {
    const board = createWorkBoard(target, { virtualizeColumns: true, columns });
    const log = createLog(target);
    board.addEventListener('war-rendered-columns-change', (event) => {
      const { columnIds, total } = (
        event as CustomEvent<{ columnIds: string[]; total: number }>
      ).detail;
      log(`${columnIds.length} of ${total} columns drawn`);
    });
  },
} satisfies Example;

import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A15-F05',
  title: 'Columns from the data',
  description:
    'One column per distinct status, in a preferred order, or your own column records.',
  expectedBehavior:
    'A task with a new status creates a column; an emptied derived column goes away.',
  status: 'experimental',
  controls: [
    { name: 'derive', label: 'Derive columns', type: 'boolean', default: true },
    {
      name: 'unassigned',
      label: 'Show unassigned column',
      type: 'boolean',
      default: true,
    },
    {
      name: 'order',
      label: 'Column order',
      type: 'text',
      default: 'todo,doing,done',
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'deriveColumns, columnOrder, unassignedColumn',
      type: 'boolean, string[], boolean | { title }',
      description:
        'Also keepEmptyDerivedColumns and columnFieldMap ({ id, title }). Set them with the columns and cards.',
    },
  ],
  sources: workSources(
    "board.deriveColumns = true;\nboard.columnOrder = ['todo', 'doing'];",
  ),
  render(target, values) {
    const add = target.ownerDocument.createElement('button');
    add.type = 'button';
    add.textContent = 'Add a task with a new status';
    target.append(add);
    const board = createWorkBoard(target, {
      columns: values.derive ? [] : [{ id: 'todo', title: 'To Do' }],
      deriveColumns: Boolean(values.derive),
      columnOrder: String(values.order).split(','),
      unassignedColumn: Boolean(values.unassigned),
      cards: ['todo', 'doing', 'done', 'review', 'blocked'].map((status) => ({
        id: status,
        title: `Task in ${status}`,
        columnId: status,
      })),
      reorderable: true,
    });
    const log = createLog(target);
    let count = 0;
    add.addEventListener('click', () => {
      const status = `stage ${(count += 1)}`;
      board.cards = [
        ...board.cards,
        { id: status, title: `Task in ${status}`, columnId: status },
      ];
      log(status);
    });
  },
} satisfies Example;

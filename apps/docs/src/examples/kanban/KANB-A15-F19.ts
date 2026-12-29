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
  featureId: 'KANB-A15-F19',
  title: 'Optimistic create, edit and delete',
  description:
    'A new card shows at once with a temporary id; what you do to it waits for the real one.',
  expectedBehavior:
    'Add a card and move it before it is saved: the log shows the new id, then the move.',
  status: 'experimental',
  controls: [
    {
      name: 'optimistic',
      label: 'Optimistic',
      type: 'boolean',
      default: true,
    },
    { name: 'fail', label: 'Server refuses', type: 'boolean', default: false },
  ],
  api: [
    {
      kind: 'Property',
      name: 'optimistic',
      type: 'boolean | { move, create, update }',
      description: 'False keeps a change dimmed until it is saved.',
    },
    {
      kind: 'Property',
      name: 'generateTempId, onIdReconciled, isTempId(id)',
      type: '() => string, ({ tempId, id }) => void, (id) => boolean',
      description:
        'Also onMutationError and onRollback, and the war-mutations-discarded event.',
    },
  ],
  sources: workSources(
    'board.onIdReconciled = ({ tempId, id }) => rename(tempId, id);',
  ),
  render(target, values) {
    const cards: KanbanCard[] = [
      { id: '1', title: 'Fix the login', columnId: 'todo' },
    ];
    let saved = 100;
    const answer = <T>(value: T): Promise<T> =>
      new Promise((resolve, reject) =>
        setTimeout(
          () =>
            values.fail ? reject(new Error('Refused')) : resolve(value),
          2000,
        ),
      );
    const board = createWorkBoard(target, {
      columns,
      editable: true,
      reorderable: true,
      optimistic: Boolean(values.optimistic),
      dataAdapter: {
        loadItems: ({ columnId }) =>
          Promise.resolve(cards.filter((card) => card.columnId === columnId)),
        createItem: (card) => answer({ ...card, id: String((saved += 1)) }),
        updateItem: () => answer(undefined),
        moveItem: () => answer(undefined),
        deleteItem: () => answer(undefined),
      },
    });
    const log = createLog(target);
    board.onIdReconciled = ({ tempId, id }) => log(`${tempId} is now ${id}`);
    board.addEventListener('war-adapter-call', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
  },
} satisfies Example;

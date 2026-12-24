import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';
import type { KanbanCard, KanbanDataAdapter } from '@warlockcode/warui';

const columns = [
  { id: 'todo', title: 'To Do' },
  { id: 'doing', title: 'In Progress' },
];

/** An in-memory server that answers after `latency` milliseconds. */
function createMemoryAdapter(latency: number): KanbanDataAdapter {
  let rows: KanbanCard[] = [
    { id: '1', title: 'Write the brief', columnId: 'todo' },
    { id: '2', title: 'Review the API', columnId: 'todo' },
    { id: '3', title: 'Ship the board', columnId: 'doing' },
  ];
  const answer = <T>(value: T): Promise<T> =>
    new Promise((resolve) => setTimeout(() => resolve(value), latency));
  return {
    loadColumns: () => answer(columns),
    loadItems: ({ columnId }) =>
      answer(rows.filter((card) => card['columnId'] === columnId)),
    moveItem: ({ id, toColumnId, index }) => {
      const moved = rows.find((card) => card.id === id)!;
      const rest = rows.filter((card) => card !== moved);
      const next = rest.filter((card) => card['columnId'] === toColumnId)[
        index
      ];
      rest.splice(next ? rest.indexOf(next) : rest.length, 0, {
        ...moved,
        columnId: toColumnId,
      });
      rows = rest;
      return answer(undefined);
    },
    createItem: (item) => {
      rows = [...rows, item];
      return answer(item);
    },
    updateItem: (item) => {
      rows = rows.map((card) => (card.id === item.id ? item : card));
      return answer(item);
    },
    deleteItem: (id) => {
      rows = rows.filter((card) => card.id !== id);
      return answer(undefined);
    },
  };
}

export default {
  featureId: 'KANB-A15-F11',
  title: 'Remote data adapter',
  description:
    'The board loads and saves through your functions, with any transport.',
  expectedBehavior:
    'The log shows loadColumns, then loadItems per column, then one call per change. Removing a method removes its controls.',
  status: 'experimental',
  controls: [
    {
      name: 'latency',
      label: 'Latency (ms)',
      type: 'number',
      default: 400,
      min: 0,
      max: 3000,
    },
    { name: 'create', label: 'createItem', type: 'checkbox', default: true },
    { name: 'remove', label: 'deleteItem', type: 'checkbox', default: true },
    { name: 'move', label: 'moveItem', type: 'checkbox', default: true },
  ],
  api: [
    {
      kind: 'Property',
      name: 'dataAdapter',
      type: 'KanbanDataAdapter',
      description:
        'loadColumns, loadItems, moveItem, createItem, updateItem and deleteItem. Each call receives an AbortSignal.',
    },
    {
      kind: 'Property',
      name: 'adapterMode',
      type: "'hybrid'",
      description: 'Shows your cards as a cache while the adapter loads.',
    },
    {
      kind: 'Method',
      name: 'refresh()',
      type: '() => void',
      description: 'Loads everything again.',
    },
    {
      kind: 'Event',
      name: 'war-adapter-call',
      type: '{ method, params }',
      description: 'Sent before each call.',
    },
  ],
  sources: workSources(
    'board.dataAdapter = {\n  loadColumns: ({ signal }) => api.columns(signal),\n  loadItems: ({ columnId }, { signal }) => api.cards(columnId, signal),\n  moveItem: (move, { signal }) => api.move(move, signal),\n};',
  ),
  render(target, values) {
    const adapter = createMemoryAdapter(Number(values.latency));
    if (!values.create) delete adapter.createItem;
    if (!values.remove) delete adapter.deleteItem;
    if (!values.move) delete adapter.moveItem;
    const button = target.ownerDocument.createElement('button');
    button.type = 'button';
    button.textContent = 'Refresh';
    target.append(button);
    const board = createWorkBoard(target, {
      columns: [],
      cards: [],
      editable: true,
      reorderable: true,
      dataAdapter: adapter,
    });
    const log = createLog(target);
    const calls: string[] = [];
    board.addEventListener('war-adapter-call', (event) => {
      calls.push((event as CustomEvent<{ method: string }>).detail.method);
      log(calls.slice(-6).join(', '));
    });
    button.addEventListener('click', () => board.refresh());
  },
} satisfies Example;

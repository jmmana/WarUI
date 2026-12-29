import {
  createLog,
  createWorkBoard,
  workCards,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

const columns = [
  { id: 'todo', title: 'To Do' },
  { id: 'doing', title: 'In Progress' },
  { id: 'done', title: 'Done' },
];

export default {
  featureId: 'KANB-A15-F01',
  title: 'Uncontrolled board with default data',
  description:
    'Give defaultColumns and defaultItems once; the board keeps its own data and reports changes. Choose it when nothing else edits the data; choose controlled mode when your store does.',
  expectedBehavior:
    'Cards move without any handler. Each change is logged, Read current state prints the cards and Reset restores the first ones.',
  status: 'experimental',
  controls: [
    {
      name: 'log',
      label: 'Log change events',
      type: 'checkbox',
      default: true,
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'defaultItems',
      type: 'KanbanCard[]',
      description: 'Cards read once, at mount.',
    },
    {
      kind: 'Property',
      name: 'defaultColumns',
      type: 'KanbanColumn[]',
      description: 'Columns read once, at mount.',
    },
    {
      kind: 'Property',
      name: 'onItemsChange',
      type: '(items, change) => void',
      description: 'Called once per change by the user.',
    },
    {
      kind: 'Property',
      name: 'onColumnsChange',
      type: '(columns, change) => void',
      description: 'The same for columns.',
    },
    {
      kind: 'Method',
      name: 'getItems()',
      type: '() => KanbanCard[]',
      description: 'A copy of the cards.',
    },
    {
      kind: 'Method',
      name: 'getColumns()',
      type: '() => KanbanColumn[]',
      description: 'A copy of the columns.',
    },
    {
      kind: 'Method',
      name: 'reset()',
      type: '() => void',
      description: 'Back to the default lists.',
    },
  ],
  sources: workSources(
    'board.defaultColumns = columns;\nboard.defaultItems = cards;\nboard.reorderable = true;',
  ),
  render(target, values) {
    const bar = target.ownerDocument.createElement('p');
    const reset = target.ownerDocument.createElement('button');
    const read = target.ownerDocument.createElement('button');
    reset.type = read.type = 'button';
    reset.textContent = 'Reset to defaults';
    read.textContent = 'Read current state';
    bar.append(reset, ' ', read);
    target.append(bar);
    let log: (line: string) => void = () => {};
    const board = createWorkBoard(target, {
      columns: [],
      cards: [],
      reorderable: true,
      defaultColumns: columns,
      defaultItems: workCards,
      onItemsChange: (items, change) => {
        if (values.log)
          log(`onItemsChange: ${change.type}, ${items.length} cards`);
      },
    });
    log = createLog(target);
    reset.addEventListener('click', () => board.reset());
    read.addEventListener('click', () =>
      log(
        JSON.stringify(
          board.getItems().map(({ id, columnId }) => [id, columnId]),
        ),
      ),
    );
  },
} satisfies Example;

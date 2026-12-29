import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';
import type { KanbanCard } from '@warlockcode/warui';

const columns = [
  { id: 'open', title: 'Open' },
  { id: 'done', title: 'Done' },
];
type Issue = { id: string; title: string; fields: { status: string } };
const issues: Issue[] = [
  { id: '1', title: 'Fix the login', fields: { status: 'open' } },
  { id: '2', title: 'Write the guide', fields: { status: 'done' } },
];

export default {
  featureId: 'KANB-A15-F04',
  title: 'Accessors and setters',
  description:
    'Read nested or computed values with dot paths or functions; a setter returns the new record.',
  expectedBehavior:
    'Moving a card replaces only its nested status. Without a setter the column is computed and refuses cards.',
  status: 'experimental',
  controls: [
    {
      name: 'mode',
      label: 'Mode',
      type: 'select',
      default: 'path',
      options: [
        { value: 'path', label: 'Dot path' },
        { value: 'functions', label: 'Getter and setter' },
        { value: 'computed', label: 'Computed column (no setter)' },
      ],
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'getItemColumnId, setItemColumnId',
      type: '(record) => string, (record, value, context) => record',
      description:
        'Setters win over fieldMap for writes. Also getItemId, getItemTitle, getItemOrder and setItemOrder.',
    },
  ],
  sources: workSources(
    "board.fieldMap = { columnId: 'fields.status' };\nboard.cards = issues;",
  ),
  render(target, values) {
    const mode = String(values.mode);
    const board = createWorkBoard(target, {
      columns,
      cards: issues as unknown as KanbanCard[],
      fieldMap: mode === 'path' ? { columnId: 'fields.status' } : {},
      reorderable: true,
    });
    if (mode !== 'path')
      board.getItemColumnId = (record: Issue) => record.fields.status;
    if (mode === 'functions')
      board.setItemColumnId = (record: Issue, status) => ({
        ...record,
        fields: { ...record.fields, status },
      });
    const log = createLog(target);
    board.addEventListener('war-card-move', () =>
      setTimeout(() => log(JSON.stringify(board.cards))),
    );
  },
} satisfies Example;

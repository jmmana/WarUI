import {
  createKanbanParityAudit,
  getKanbanParity,
  WarKanban,
} from '@warlockcode/warui';
import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import { check } from '../../lib/element-example.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A07-F27',
  title: 'Every pointer action has keys',
  description: 'A parity matrix, your own commands and an audit.',
  expectedBehavior:
    'With the audit on, the added double-click action is reported. Register its command: the warning goes, E archives the focused card and the matrix gains a row.',
  status: 'experimental',
  controls: [
    check('audit', 'Parity audit', true),
    check('register', 'Register the keyboard command', false),
  ],
  api: [
    {
      kind: 'Property',
      name: 'keyboard.commands',
      type: 'KanbanCustomCommand[]',
      description: 'Your card commands, with their keys and pointer event.',
    },
    {
      kind: 'Function',
      name: 'createKanbanParityAudit(board) / getKanbanParity(board)',
      type: '() => void / KanbanParityRow[]',
      description:
        'Development-only warnings, and the matrix of pointer actions and keys.',
    },
  ],
  sources: workSources(
    "const stop = createKanbanParityAudit(board);\nboard.keyboard = { commands: [{ id: 'archive', label: 'Archive', keys: 'e', pointer: 'dblclick', run: archive }] };",
  ),
  render(target, values) {
    const board = createWorkBoard(target, { reorderable: true });
    const log = createLog(target);
    const archive = (id: string): void => {
      board.cards = board.cards.filter((card) => card.id !== id);
    };
    board.keyboard = {
      commands: values.register
        ? [
            {
              id: 'archive',
              label: 'Archive',
              keys: 'e',
              pointer: 'dblclick',
              run: archive,
            },
          ]
        : [],
    };
    board.addEventListener('war-parity-warning', (event) =>
      log((event as CustomEvent<{ message: string }>).detail.message),
    );
    WarKanban.development = values.audit !== false;
    createKanbanParityAudit(board);
    board.addEventListener('dblclick', () => {
      if (board.activeItem) archive(board.activeItem);
    });
    const table = target.ownerDocument.createElement('table');
    for (const row of getKanbanParity(board)) {
      const line = table.insertRow();
      line.insertCell().textContent = row.pointer;
      line.insertCell().textContent = row.keyboard;
    }
    target.append(table);
  },
} satisfies Example;

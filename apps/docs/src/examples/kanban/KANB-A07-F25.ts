import type { KanbanCommandId } from '@warlockcode/warui';
import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import { check, choice } from '../../lib/element-example.js';
import type { Example } from '../../lib/examples.js';

const commands = [
  'focus.card',
  'focus.down',
  'card.moveToTop',
  'card.positionDialog',
  'move.start',
  'move.cancel',
] as const;

export default {
  featureId: 'KANB-A07-F25',
  title: 'Focus and commands from code',
  description: 'Drive the board from a link or a toolbar of your own.',
  expectedBehavior:
    'Type a card id (a to f) and run a command: it behaves as the key does, and war-command says it came from the API. An unknown id is reported.',
  status: 'experimental',
  controls: [
    choice('command', 'Command', 'focus.card', commands),
    check('still', 'Do not scroll when focusing'),
  ],
  api: [
    {
      kind: 'Method',
      name: 'focusCard(cardId) / executeCommand(commandId, cardId?, place?)',
      type: 'Promise',
      description:
        'Any command by id, focus.column and move.start or move.cancel included. An unknown card rejects with code CARD_NOT_FOUND.',
    },
    {
      kind: 'Property',
      name: 'activeItem',
      type: 'string | undefined',
      description: 'The card with, or last with, the focus of the board.',
    },
  ],
  sources: workSources(
    "Object.assign(board, { reorderable: true });\nboard.focusCard('b');",
  ),
  render(target, values) {
    const document = target.ownerDocument;
    const form = document.createElement('form');
    const field = document.createElement('input');
    field.value = 'b';
    field.setAttribute('aria-label', 'Card id');
    const run = document.createElement('button');
    run.textContent = 'Run';
    form.append(field, run);
    target.append(form);
    const board = createWorkBoard(target, { reorderable: true });
    const log = createLog(target);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      void board
        .executeCommand(
          String(values.command ?? 'focus.card') as KanbanCommandId,
          field.value,
          {
            preventScroll: Boolean(values.still),
          },
        )
        .then((done) => {
          if (!done) log('The command did not apply');
        })
        .catch((error: Error) => log(error.message));
    });
    board.addEventListener('war-command', (event) => {
      const { commandId, source } = (
        event as CustomEvent<{ commandId: string; source: string }>
      ).detail;
      log(`${commandId} from ${source}, active: ${board.activeItem ?? 'none'}`);
    });
  },
} satisfies Example;

import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import { check } from '../../lib/element-example.js';
import type { Example } from '../../lib/examples.js';

const cards = Array.from({ length: 15 }, (_, at) => ({
  id: `b${at + 1}`,
  title: `Backlog item ${at + 1}`,
  columnId: 'todo',
}));
const keymap = {
  'card.moveToTop': 'Mod+Shift+ArrowUp',
  'card.moveToBottom': 'Mod+Shift+ArrowDown',
  'card.moveUp': 'Alt+ArrowUp',
  'card.moveDown': 'Alt+ArrowDown',
} as const;

export default {
  featureId: 'KANB-A07-F11',
  title: 'Precise position commands',
  description: 'Reorder without carrying a card step by step.',
  expectedBehavior:
    'With these keys bound, Ctrl or Cmd with Shift and Arrow Up moves a card to the top and Alt with Arrow Down swaps it one place down. The dialog asks for a column and a position counted from 1.',
  status: 'experimental',
  controls: [check('confirm', 'Confirm before a move')],
  api: [
    {
      kind: 'Method',
      name: 'executeCommand(commandId, cardId?, place?)',
      type: '(string, string?, { columnId, index }?) => Promise<boolean>',
      description:
        'card.moveToTop, card.moveToBottom, card.moveUp, card.moveDown, card.move and card.positionDialog.',
    },
  ],
  sources: workSources(
    `Object.assign(board, { reorderable: true, keyboard: { keymap: ${JSON.stringify(keymap)} } });\nboard.executeCommand('card.positionDialog', 'a');`,
  ),
  render(target, values) {
    const document = target.ownerDocument;
    const open = document.createElement('button');
    open.type = 'button';
    open.textContent = 'Move to position…';
    target.append(open);
    const board = createWorkBoard(target, { cards, reorderable: true });
    board.keyboard = { keymap };
    const log = createLog(target);
    open.addEventListener('click', () => {
      void board.executeCommand('card.positionDialog');
    });
    board.addEventListener('war-card-move', (event) => {
      if (values.confirm && !window.confirm('Move this card?'))
        event.preventDefault();
      else log('Card moved');
    });
  },
} satisfies Example;

import { handleKanbanFocusReturn } from '@warlockcode/warui';
import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import { check } from '../../lib/element-example.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A07-F20',
  title: 'Focus comes back after a dialog',
  description: 'Your own dialogs return focus as the built-in menu does.',
  expectedBehavior:
    'Focus a card and press a button below. Cancel returns to the card, Delete moves to the next card and Duplicate to the copy. Shift+F10 then Escape returns too.',
  status: 'experimental',
  controls: [check('restore', 'Restore focus on close', true)],
  api: [
    {
      kind: 'Function',
      name: 'handleKanbanFocusReturn(board, open)',
      type: '(WarKanban, () => T | Promise<T>) => Promise<T>',
      description:
        'Runs open and then returns focus: to the card, a new card or a neighbour. keyboard.restoreFocusOnClose turns it off.',
    },
  ],
  sources: workSources(
    "handleKanbanFocusReturn(board, () => window.confirm('Delete the card?'));",
  ),
  render(target, values) {
    const document = target.ownerDocument;
    const bar = document.createElement('p');
    target.append(bar);
    const board = createWorkBoard(target, { reorderable: true });
    board.keyboard = {
      restoreFocusOnClose: values.restore !== false,
      moveMenu: { button: true },
    };
    const log = createLog(target);
    const add = (label: string, change: (id: string) => void): void => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      bar.append(button);
      button.addEventListener('click', () => {
        const id = board.activeItem;
        if (!id) return log('Focus a card first');
        void handleKanbanFocusReturn(board, () => change(id));
      });
    };
    add('Cancel', () => undefined);
    add('Delete', (id) => {
      if (window.confirm('Delete the card?'))
        board.cards = board.cards.filter((card) => card.id !== id);
    });
    add('Duplicate', (id) => {
      const card = board.cards.find((item) => item.id === id)!;
      board.cards = [
        ...board.cards,
        { ...card, id: `${id}-copy-${board.cards.length}` },
      ];
    });
  },
} satisfies Example;

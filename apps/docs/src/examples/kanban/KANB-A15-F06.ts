import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';
import {
  applyBoardChange,
  invertBoardChange,
  type KanbanBoardChange,
} from '@warlockcode/warui/components/kanban/board-change';

export default {
  featureId: 'KANB-A15-F06',
  title: 'Change descriptors and reducer helpers',
  description:
    'Every change comes with a plain description that applyBoardChange applies and invertBoardChange reverses, without touching what you pass in.',
  expectedBehavior:
    'Each move is logged as data; Undo and Redo walk the history.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'applyBoardChange()',
      type: '(state, change) => state',
      description:
        "From '@warlockcode/warui/components/kanban/board-change'. state is { cards, columns }.",
    },
    {
      kind: 'Function',
      name: 'invertBoardChange()',
      type: '(change) => change',
      description:
        'The change that undoes it. Types: move, create, update, delete, reorderColumn, batch.',
    },
  ],
  sources: workSources(
    'board.onItemsChange = (items, change) => history.push(change);',
  ),
  render(target) {
    const bar = target.ownerDocument.createElement('p');
    const undo = target.ownerDocument.createElement('button');
    const redo = target.ownerDocument.createElement('button');
    undo.type = redo.type = 'button';
    undo.textContent = 'Undo';
    redo.textContent = 'Redo';
    bar.append(undo, ' ', redo);
    target.append(bar);
    const done: KanbanBoardChange[] = [];
    const undone: KanbanBoardChange[] = [];
    let log: (line: string) => void = () => {};
    const board = createWorkBoard(target, {
      reorderable: true,
      onItemsChange: (items, change) => {
        board.cards = items;
        done.push(change);
        undone.length = 0;
        log(
          `${change.type}: ${change.cards?.map((entry) => entry.id).join(', ')}`,
        );
      },
    });
    log = createLog(target);
    const step = (
      from: KanbanBoardChange[],
      to: KanbanBoardChange[],
      isUndo: boolean,
    ): void => {
      const change = from.pop();
      if (!change) return;
      to.push(change);
      board.cards = applyBoardChange(
        { cards: board.cards, columns: board.columns },
        isUndo ? invertBoardChange(change) : change,
      ).cards;
      log(`${isUndo ? 'Undid' : 'Redid'} ${change.type}`);
    };
    undo.addEventListener('click', () => step(done, undone, true));
    redo.addEventListener('click', () => step(undone, done, false));
  },
} satisfies Example;

import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A15-F18',
  title: 'Roll back a move the server rejects',
  description: 'The card moves at once and returns if the save fails.',
  expectedBehavior:
    'Move a card. It is marked as pending, then stays, or goes back with an announcement when the save is refused.',
  status: 'experimental',
  controls: [
    {
      name: 'reject',
      label: 'Server rejects',
      type: 'checkbox',
      default: true,
    },
  ],
  api: [
    {
      kind: 'Event',
      name: 'war-card-move',
      type: 'KanbanCardMoveDetail',
      description:
        'detail.waitUntil(promise): a rejection or false undoes the move.',
    },
    {
      kind: 'Event',
      name: 'war-change-rejected',
      type: 'CustomEvent',
      description: 'The change was rolled back.',
    },
  ],
  sources: workSources(
    'board.reorderable = true;\nboard.addEventListener("war-card-move", (event) => event.detail.waitUntil(fetch("/move", { method: "POST" }).then((response) => response.ok)));',
  ),
  render(target, values) {
    const board = createWorkBoard(target, { reorderable: true });
    const log = createLog(target);
    board.addEventListener('war-card-move', (event) => {
      const answer = new Promise<boolean>((resolve) =>
        setTimeout(() => resolve(!values.reject), 1200),
      );
      (event as CustomEvent).detail.waitUntil(answer);
      log('Saving…');
      void answer.then((saved) =>
        log(saved ? 'Saved' : 'Rejected: the card went back'),
      );
    });
  },
} satisfies Example;

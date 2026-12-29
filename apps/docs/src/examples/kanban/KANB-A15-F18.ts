import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';
import { html } from 'lit';

export default {
  featureId: 'KANB-A15-F18',
  title: 'Optimistic moves with rollback',
  description: 'A card moves at once and returns when the server refuses.',
  expectedBehavior:
    'Drag a card to another column: it stays marked for a moment, then goes back and the line says why.',
  status: 'experimental',
  controls: [
    { name: 'optimistic', label: 'Optimistic', type: 'boolean', default: true },
    {
      name: 'indicator',
      label: 'pendingTemplate',
      type: 'checkbox',
      default: true,
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'optimistic, onRollback, onMutationError',
      type: 'boolean | { move }, (rollback) => void, (failure) => void',
      description: 'False keeps a moved card dimmed until it is saved.',
    },
    {
      kind: 'Property',
      name: 'pendingTemplate',
      type: '(card) => TemplateResult',
      description: 'Drawn inside a card while its change is pending.',
    },
    {
      kind: 'Event',
      name: 'war-card-move',
      type: 'KanbanCardMoveDetail',
      description:
        'Call detail.waitUntil(promise); resolve with the saved card to replace the optimistic one.',
    },
    {
      kind: 'Event',
      name: 'war-change-rollback',
      type: '{ change, error, restoredState }',
      description: 'A refused change was undone.',
    },
  ],
  sources: workSources(
    "board.reorderable = true;\nboard.addEventListener('war-card-move', (event) => event.detail.waitUntil(save(event.detail)));\nboard.addEventListener('war-change-rollback', (event) => console.log(event.detail.error));",
  ),
  render(target, values) {
    const board = createWorkBoard(target, {
      reorderable: true,
      optimistic: Boolean(values.optimistic),
      pendingTemplate: values.indicator
        ? () => html`<small>Saving…</small>`
        : undefined,
    });
    const log = createLog(target);
    board.addEventListener('war-card-move', (event) => {
      const { waitUntil } = (
        event as CustomEvent<{ waitUntil(result: Promise<unknown>): void }>
      ).detail;
      waitUntil(
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Server unavailable')), 1500),
        ),
      );
    });
    board.addEventListener('war-change-rollback', (event) => {
      const { error } = (event as CustomEvent<{ error: Error }>).detail;
      log(`Rolled back: ${error.message}`);
    });
  },
} satisfies Example;

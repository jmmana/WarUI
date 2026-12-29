import { createApiDemo, apiSources } from '../../lib/kanban-api-demo.js';
import { check } from '../../lib/element-example.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A18-F20',
  title: 'Move many cards at once',
  description: 'batch draws once and sends batchCommitted.',
  expectedBehavior:
    'batchCommitted lists each result; deferred after-events come after the commit.',
  status: 'experimental',
  controls: [check('defer', 'Defer after-events', true)],
  api: [
    {
      kind: 'Method',
      name: 'batch(fn, options) / beginBatch / endBatch',
      type: 'Promise<KanbanBatchResult>',
      default: '-',
      description: 'Nested batches join the outer one.',
    },
    {
      kind: 'Event',
      name: 'batchCommitted',
      type: '{ operations }',
      default: '-',
      description: 'Once.',
    },
  ],
  sources: apiSources(
    "await api.batch(() => ids.forEach((id) => api.moveCard(id, { columnId: 'done' })));",
  ),
  render(target, values) {
    const demo = createApiDemo(target);
    demo.watch('batchCommitted cardMoved');
    demo.addButton('Move all to Done', (api) =>
      api.batch(
        () => {
          for (const card of demo.board.cards)
            void api.moveCard(card.id, { columnId: 'done' });
        },
        { deferAfterEvents: values.defer !== false },
      ),
    );
  },
} satisfies Example;

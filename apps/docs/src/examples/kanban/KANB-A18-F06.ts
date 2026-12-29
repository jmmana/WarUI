import { createApiDemo, apiSources } from '../../lib/kanban-api-demo.js';
import { check } from '../../lib/element-example.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A18-F06',
  title: 'See which fields changed',
  description: 'cardEdited lists { field: { from, to } }.',
  expectedBehavior:
    'Only changed fields are listed; an edit that changes nothing fires nothing.',
  status: 'experimental',
  controls: [check('lock', 'Lock the priority field', false)],
  api: [
    {
      kind: 'Event',
      name: 'beforeCardEdit / cardEdited',
      type: 'detail.changes',
      default: '-',
      description: 'Nested fields use dot paths.',
    },
    {
      kind: 'Method',
      name: 'updateCard(id, patch)',
      type: 'Promise<KanbanActionResult>',
      default: '-',
      description: 'Same events, origin api.',
    },
  ],
  sources: apiSources("await api.updateCard(id, { title: 'New title' });"),
  render(target, values) {
    const demo = createApiDemo(target, { editable: true });
    demo.watch(
      'cardEdited cardEditCancelled',
      (event) => `${event.type} ${JSON.stringify(event.detail['changes'])}`,
    );
    void demo.api.then((api) =>
      api.on('beforeCardEdit', (event) => {
        const changes = event.detail['changes'] as object;
        if (values.lock && 'priority' in changes)
          event.preventDefault('locked');
      }),
    );
    demo.addButton('Change priority', (api) =>
      api.updateCard(demo.board.cards[0]!.id, { priority: 'Low' }),
    );
  },
} satisfies Example;

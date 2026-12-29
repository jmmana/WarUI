import { createApiDemo, apiSources } from '../../lib/kanban-api-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A18-F05',
  title: 'Fill or refuse a new card',
  description: 'beforeCardAdd may change detail.card.',
  expectedBehavior:
    'The added card gets a ticket number. An empty title is refused.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Event',
      name: 'beforeCardAdd',
      type: 'detail.card',
      default: '-',
      description: 'Writable draft; an id in use is refused.',
    },
    {
      kind: 'Method',
      name: 'addCard(card, { position })',
      type: 'Promise<KanbanActionResult>',
      default: '-',
      description: 'At the top or the bottom.',
    },
  ],
  sources: apiSources(
    "api.on('beforeCardAdd', (e) => { e.detail.card = { ...e.detail.card, ticket: 'T-1' }; });",
  ),
  render(target) {
    const demo = createApiDemo(target, { editable: true });
    let ticket = 100;
    demo.watch('cardAdded cardAddCancelled');
    void demo.api.then((api) =>
      api.on('beforeCardAdd', (event) => {
        const card = event.detail['card'] as { title: string };
        if (!card.title.trim()) event.preventDefault('title is empty');
        else event.detail['card'] = { ...card, ticket: `T-${(ticket += 1)}` };
      }),
    );
    demo.addButton('Add card', (api) =>
      api.addCard({ title: 'New task' }, { position: 'top' }),
    );
  },
} satisfies Example;

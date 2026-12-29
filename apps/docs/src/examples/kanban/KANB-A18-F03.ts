import { createApiDemo, apiSources } from '../../lib/kanban-api-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A18-F03',
  title: 'One envelope for every event',
  description: 'type, timestamp, origin, batchId, cancelable and detail.',
  expectedBehavior:
    'Dragging, the keyboard and the button give the same detail with a different origin.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Event',
      name: 'KanbanApiEvent',
      type: '{ type, timestamp, origin, batchId, cancelable, detail }',
      default: '-',
      description: 'Frozen after dispatch.',
    },
  ],
  sources: apiSources("api.on('cardMoved', (event) => event.origin);"),
  render(target) {
    const demo = createApiDemo(target, { reorderable: true });
    demo.watch('cardMoved', (event) => JSON.stringify(event));
    demo.addButton('Move by API', (api) =>
      api.moveCard(demo.board.cards[0]!.id, { columnId: 'done' }),
    );
  },
} satisfies Example;

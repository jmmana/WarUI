import { createApiDemo, apiSources } from '../../lib/kanban-api-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A18-F02',
  title: 'Follow the events in a log',
  description: 'on, once and off.',
  expectedBehavior:
    'Every change adds a line. Unsubscribe stops the move lines only.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'on / off / once',
      type: '(type, handler) => void',
      default: '-',
      description: 'The same handler is added once.',
    },
    {
      kind: 'Option',
      name: 'on',
      type: 'Record<string, handler>',
      default: '-',
      description: 'Handlers given to getKanbanApi.',
    },
  ],
  sources: apiSources(
    "api.on('cardMoved', handler);\napi.off('cardMoved', handler);",
  ),
  render(target) {
    const demo = createApiDemo(target, { reorderable: true, editable: true });
    const moved = () => demo.log('cardMoved');
    void demo.api.then((api) => api.on('cardMoved', moved));
    demo.watch('cardAdded cardEdited cardDeleted selectionChanged laneChanged');
    demo.addButton('off(cardMoved)', (api) => api.off('cardMoved', moved));
  },
} satisfies Example;

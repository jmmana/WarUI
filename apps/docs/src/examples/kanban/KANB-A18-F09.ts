import { createApiDemo, apiSources } from '../../lib/kanban-api-demo.js';
import { check } from '../../lib/element-example.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A18-F09',
  title: 'Follow a drag',
  description: 'beforeDragStart, dragStart, dragOver, dragLeave and dragEnd.',
  expectedBehavior:
    'A locked card shakes and does not move. dragEnd says moved, cancelled, vetoed or no-op.',
  status: 'experimental',
  controls: [check('lock', 'Lock the first card', true)],
  api: [
    {
      kind: 'Event',
      name: 'beforeDragStart',
      type: 'cancelable',
      default: '-',
      description: 'Locks a card.',
    },
    {
      kind: 'Event',
      name: 'dragEnd',
      type: '{ dropped, result }',
      default: '-',
      description: 'Also after Escape.',
    },
  ],
  sources: apiSources("api.on('dragEnd', (e) => e.detail.result);"),
  render(target, values) {
    const demo = createApiDemo(target, { reorderable: true });
    demo.watch('dragStart dragOver dragLeave dragEnd');
    void demo.api.then((api) =>
      api.on('beforeDragStart', (event) => {
        const [id] = event.detail['cardIds'] as string[];
        if (values.lock !== false && id === demo.board.cards[0]!.id)
          event.preventDefault('locked');
      }),
    );
  },
} satisfies Example;

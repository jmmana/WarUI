import { createApiDemo, apiSources } from '../../lib/kanban-api-demo.js';
import { check } from '../../lib/element-example.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A18-F08',
  title: 'Restrict the selection',
  description: 'beforeSelectionChange may narrow detail.added.',
  expectedBehavior: 'Completed cards are never selected; the others are.',
  status: 'experimental',
  controls: [check('block', 'Block completed cards', true)],
  api: [
    {
      kind: 'Event',
      name: 'beforeSelectionChange / selectionChanged',
      type: '{ added, removed, selected }',
      default: '-',
      description: 'One event per change.',
    },
    {
      kind: 'Method',
      name: 'selectCards(ids) / clearSelection()',
      type: 'string[] / void',
      default: '-',
      description: 'From code.',
    },
  ],
  sources: apiSources("api.selectCards(['a', 'b']);"),
  render(target, values) {
    const demo = createApiDemo(target, { selectionMode: 'multiple' });
    demo.watch('selectionChanged');
    void demo.api.then((api) =>
      api.on('beforeSelectionChange', (event) => {
        if (values.block === false) return;
        const added = event.detail['added'] as string[];
        added.splice(
          0,
          added.length,
          ...added.filter(
            (id) => !demo.board.cards.find((c) => c.id === id)?.['completed'],
          ),
        );
      }),
    );
    demo.addButton('Select all', (api) =>
      api.selectCards(demo.board.cards.map((card) => card.id)),
    );
    demo.addButton('Clear', (api) => api.clearSelection());
  },
} satisfies Example;

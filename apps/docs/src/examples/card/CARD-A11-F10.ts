import { cardExample, choice } from '../../lib/card-example.js';
import { reliabilityDemo } from '../../lib/card-reliability-demo.js';
import { WarCard } from '@warlockcode/warui';

export default cardExample({
  featureId: 'CARD-A11-F10',
  title: 'Concurrent expand rate limiting',
  expectedBehavior:
    'Expand all opens the cards in a cascade: only the configured number animate at once and the rest wait in the queue.',
  controls: [choice('limit', 'maxConcurrentExpand', '2', ['0', '1', '2', '5'])],
  attributes: { heading: 'FAQ', collapsible: '', 'animate-expand': '' },
  markup: '<p slot="body">Answer</p>',
  group: (card, values) => {
    WarCard.maxConcurrentExpand = Number(values['limit'] ?? 2);
    return reliabilityDemo(card, {
      count: 10,
      tools: [
        {
          label: 'Expand all',
          run: (_c, all) => all.forEach((c) => c.expand()),
        },
        {
          label: 'Collapse all',
          run: (_c, all) => all.forEach((c) => c.collapse()),
        },
      ],
      report: (_c, all) =>
        `open: ${all.filter((c) => c.expanded).length}, waiting: ${WarCard.expandQueue.length}`,
    });
  },
  sourceAttributes: {
    heading: 'FAQ',
    collapsible: true,
    'animate-expand': true,
  },
});

import { cardExample, choice } from '../../lib/card-example.js';
import { reliabilityDemo } from '../../lib/card-reliability-demo.js';

export default cardExample({
  featureId: 'CARD-A11-F01',
  title: 'Lightweight initial render',
  expectedBehavior:
    'Many collapsed cards are cheap: the report counts renders and layout reads (not milliseconds) and the layout reads stay at zero.',
  controls: [choice('cards', 'Cards to create', '25', ['5', '25', '100'])],
  attributes: { heading: 'FAQ', collapsible: '', 'lazy-content': '' },
  markup: '<p slot="body">Answer</p>',
  group: (card, values) =>
    reliabilityDemo(card, {
      count: Number(values['cards'] ?? 25),
      tools: [
        {
          label: 'Expand all',
          run: (_c, all) => all.forEach((c) => c.expand()),
        },
      ],
      report: (_c, all) =>
        `${all.length} cards, renders: ${all.reduce((n, c) => n + c.perf.renders, 0)}, layout reads: ${all.reduce((n, c) => n + c.perf.layoutReads, 0)}`,
    }),
});

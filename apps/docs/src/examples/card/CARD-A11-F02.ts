import { WarCard } from '@warlockcode/warui';
import { cardExample, choice } from '../../lib/card-example.js';
import { reliabilityDemo } from '../../lib/card-reliability-demo.js';

export default cardExample({
  featureId: 'CARD-A11-F02',
  title: 'Efficient expand/collapse and animation scheduling',
  expectedBehavior:
    'Expanding many cards at once shares one frame: the scheduler reports one flush for all animations, with every read before every write.',
  controls: [choice('cards', 'Cards', '12', ['3', '12', '40'])],
  attributes: { heading: 'FAQ', collapsible: '', 'animate-expand': '' },
  markup:
    '<p slot="body">Answer text that opens with a short height animation.</p>',
  group: (card, values) =>
    reliabilityDemo(card, {
      count: Number(values['cards'] ?? 12),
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
      report: (c) => {
        void c;
        const { flushes, jobs, coalesced } = WarCard.scheduling.stats;
        return `frames used: ${flushes}, animations scheduled: ${jobs}, replaced: ${coalesced}`;
      },
    }),
});

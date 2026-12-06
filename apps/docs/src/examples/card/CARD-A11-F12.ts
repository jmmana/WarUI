import { cardExample } from '../../lib/card-example.js';
import { reliabilityDemo } from '../../lib/card-reliability-demo.js';
import { WarCard } from '@warlockcode/warui';

export default cardExample({
  featureId: 'CARD-A11-F12',
  title: 'Graceful degradation when APIs are missing',
  expectedBehavior:
    'Without ResizeObserver or IntersectionObserver the card still expands, collapses and announces; the missing APIs are listed once.',
  controls: [],
  attributes: {
    heading: 'FAQ',
    collapsible: '',
    'observe-size': '',
    'announce-changes': '',
  },
  markup: '<p slot="body">Answer</p>',
  group: (card) =>
    reliabilityDemo(card, {
      tools: [
        { label: 'Toggle', run: (c) => c.toggleExpanded() },
        { label: 'Check APIs again', run: () => WarCard.refreshCapabilities() },
      ],
      report: (c) =>
        `expanded: ${c.expanded}, degraded APIs: ${WarCard.degraded.join(', ') || 'none'}`,
    }),
});

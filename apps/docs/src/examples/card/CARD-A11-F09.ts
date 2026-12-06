import { cardExample } from '../../lib/card-example.js';
import { reliabilityDemo } from '../../lib/card-reliability-demo.js';

export default cardExample({
  featureId: 'CARD-A11-F09',
  title: 'Performance metrics hooks',
  expectedBehavior:
    'With metrics on, every expand or collapse reports its timings through war-metrics and metricsHandler; with metrics off nothing is measured.',
  controls: [],
  attributes: {
    heading: 'FAQ',
    collapsible: '',
    'collect-metrics': '',
    'animate-expand': '',
  },
  markup: '<p slot="body">Answer</p>',
  group: (card) =>
    reliabilityDemo(card, {
      tools: [{ label: 'Toggle', run: (c) => c.toggleExpanded() }],
      events: ['war-metrics-report'],
      report: (c) => JSON.stringify(c.lastMetricsReport ?? 'no metrics yet'),
    }),
});

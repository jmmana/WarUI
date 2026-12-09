import { cardExample, check } from '../../lib/card-example.js';
import { reliabilityDemo } from '../../lib/card-reliability-demo.js';

export default cardExample({
  featureId: 'CARD-A11-F11',
  title: 'Deterministic snapshot testing support',
  expectedBehavior:
    'A deterministic card never animates, gets sequential ids and a frozen clock, so repeated snapshots are identical.',
  controls: [check('deterministic', 'Deterministic', true)],
  attributes: {
    heading: 'FAQ',
    collapsible: '',
    'animate-expand': '',
    'collect-metrics': '',
  },
  markup: '<p slot="body">Answer</p>',
  group: (card) =>
    reliabilityDemo(card, {
      tools: [{ label: 'Toggle', run: (c) => c.toggleExpanded() }],
      report: (c) =>
        `deterministic: ${c.isDeterministic}, body id: ${c.testPart('body')?.id ?? ''}, last total: ${c.lastMetricsReport?.totalMs ?? 'n/a'}`,
    }),
});

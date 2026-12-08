import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A06-F05',
  title: 'Target line with label',
  description: 'Target line with label.',
  expectedBehavior: 'A labelled line marks the goal of 70.',
  code: "  referenceLines: [{ id: 'goal', value: 70, label: { text: 'Goal' } }],",
  props: {
    referenceLines: [{ id: 'goal', value: 70, label: { text: 'Goal' } }],
  },
});

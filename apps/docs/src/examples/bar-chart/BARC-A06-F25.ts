import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A06-F25',
  title: 'Accessible annotation summary',
  description: 'Accessible annotation summary.',
  expectedBehavior:
    'Press n on the chart to walk through every element; a list shows them.',
  code: "  referenceLines: [{ id: 'goal', value: 70, label: { text: 'Goal' } }], statLines: [{ type: 'mean' }], annotationOptions: { a11y: { includeInDataTable: true } },",
  props: {
    referenceLines: [{ id: 'goal', value: 70, label: { text: 'Goal' } }],
    statLines: [{ type: 'mean' }],
    annotationOptions: { a11y: { includeInDataTable: true } },
  },
});

import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A06-F15',
  title: 'Off-range indicator',
  description: 'Off-range indicator.',
  expectedBehavior:
    'The target of 150 is outside the axis, so an arrow says where.',
  code: "  valueAxis: { min: 0, max: 100 }, referenceLines: [{ id: 'stretch', value: 150, label: { text: 'Stretch' } }],",
  props: {
    valueAxis: { min: 0, max: 100 },
    referenceLines: [{ id: 'stretch', value: 150, label: { text: 'Stretch' } }],
  },
});

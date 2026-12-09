import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A03-F20',
  title: 'Top-N with Other',
  description: 'Group the small categories.',
  expectedBehavior: 'Two largest months plus Other.',
  code: "  topN: { count: 2, otherLabel: 'Other' }, showValues: true,",
  props: { topN: { count: 2, otherLabel: 'Other' }, showValues: true },
});

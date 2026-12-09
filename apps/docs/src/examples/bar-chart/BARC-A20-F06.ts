import { barChartExample, many } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A20-F06',
  title: 'Top-N with Other',
  description: 'Top-N with Other.',
  expectedBehavior: 'The five largest stay and the rest are merged.',
  code: "  data: many(40), pipeline: { topN: { count: 5, otherLabel: 'Other', reducer: 'mean', sortBy: 'value' } }, onEvent: 'war-aggregate',",
  props: {
    data: many(40),
    pipeline: {
      topN: { count: 5, otherLabel: 'Other', reducer: 'mean', sortBy: 'value' },
    },
    onEvent: 'war-aggregate',
  },
});

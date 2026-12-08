import { barChartExample, many } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A20-F10',
  title: 'Label collision culling',
  description: 'Label collision culling.',
  expectedBehavior: 'Overlapping labels are hidden; C50 is always kept.',
  code: "  data: many(80), pipeline: { labelCollision: { minGap: 6, priority: ['C50'] } },",
  props: {
    data: many(80),
    pipeline: { labelCollision: { minGap: 6, priority: ['C50'] } },
  },
});

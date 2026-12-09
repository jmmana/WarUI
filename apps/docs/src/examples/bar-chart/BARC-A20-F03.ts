import { barChartExample, many } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A20-F03',
  title: 'Performance budget overlay',
  description: 'Performance budget overlay.',
  expectedBehavior: 'Each render is timed against a 50 ms budget.',
  code: "  data: many(300), performance: { showPerfOverlay: true, budgetMs: 50 }, onEvent: 'war-perf-stats',",
  props: {
    data: many(300),
    performance: { showPerfOverlay: true, budgetMs: 50 },
    onEvent: 'war-perf-stats',
  },
});

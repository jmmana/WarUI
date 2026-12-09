import { barChartExample, many } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A20-F19',
  title: 'Progressive first render',
  description: 'Progressive first render.',
  expectedBehavior: 'Bars appear in chunks with progress events.',
  code: "  data: many(3000), performance: { progressive: { enabled: true, chunkSize: 200 } }, onEvent: 'war-progress',",
  props: {
    data: many(3000),
    performance: { progressive: { enabled: true, chunkSize: 200 } },
    onEvent: 'war-progress',
  },
});

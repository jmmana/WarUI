import {
  barChartExample,
  ticker,
  twoSeries,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A21-F18',
  title: 'Streaming stacked series',
  description: 'Streaming stacked series.',
  expectedBehavior: 'Stacks are recomputed on every new record.',
  code: '  streaming: { source: ticker, maxPoints: 8 }, series: twoSeries, stacked: true, legend: true,',
  props: {
    streaming: { source: ticker, maxPoints: 8 },
    series: twoSeries,
    stacked: true,
    legend: true,
  },
});

import { barChartExample, ticker } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A20-F12',
  title: 'Bounded streaming window',
  description: 'Bounded streaming window.',
  expectedBehavior: 'Only 12 bars are ever kept; the smallest leaves first.',
  code: "  streaming: { maxPoints: 12, dropPolicy: 'smallest', source: ticker }, onEvent: 'war-data-shifted',",
  props: {
    streaming: { maxPoints: 12, dropPolicy: 'smallest', source: ticker },
    onEvent: 'war-data-shifted',
  },
});

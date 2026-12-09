import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A16-F08',
  title: 'Domain and clamping',
  description: 'Outliers are clamped or flagged.',
  expectedBehavior: 'With clamp off, values past 70 turn red.',
  code: '  encoding: { scale: { domain: [0, 70], clamp: false }, legend: true },',
  props: {
    encoding: { scale: { domain: [0, 70], clamp: false }, legend: true },
  },
});

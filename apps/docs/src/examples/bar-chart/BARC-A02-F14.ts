import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A02-F14',
  title: 'Custom Baseline (Threshold Bars)',
  description: 'Bars grow from a threshold instead of zero.',
  expectedBehavior: 'Values under 60 hang below the line.',
  code: '  baseline: 60,',
  props: {
    baseline: 60,
  },
});

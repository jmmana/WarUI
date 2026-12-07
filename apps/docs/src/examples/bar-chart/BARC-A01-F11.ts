import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A01-F11',
  title: 'Bar width ratio',
  description: 'Choose how much of each band a bar takes.',
  expectedBehavior: 'Bars are thin because the ratio is 0.35.',
  code: '  barRatio: 0.35,',
  props: {
    barRatio: 0.35,
  },
});

import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A07-F07',
  title: 'Custom label formatter',
  description: 'Format value labels with a function.',
  expectedBehavior: 'Labels end in k.',
  code: '  showValues: true,\n  valueLabelFormatter: (v) => `${v}k`,',
  props: {
    showValues: true,
    valueLabelFormatter: (v: number) => `${v}k`,
  },
});

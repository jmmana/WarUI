import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A07-F19',
  title: 'Value and percent',
  description: 'A template combines the value with its share.',
  expectedBehavior:
    'Each label has two lines: the value and the share of the total.',
  code: '  dataLabels: { template: ({ value, percent }) => [`${value}`, `${percent}%`] },',
  props: {
    dataLabels: {
      template: ({ value, percent }) => [`${value}`, `${percent}%`],
    },
  },
});

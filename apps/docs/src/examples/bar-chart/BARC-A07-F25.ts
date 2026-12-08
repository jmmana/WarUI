import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A07-F25',
  title: 'Accessible labels',
  description: 'Screen readers hear the label as part of the bar name.',
  expectedBehavior:
    'Labels are decorative; each focused bar is announced with its label text.',
  code: '  dataLabels: { template: ({ value }) => `${value} thousand dollars` }, showDataTable: true,',
  props: {
    dataLabels: { template: ({ value }) => `${value} thousand dollars` },
    showDataTable: true,
  },
});

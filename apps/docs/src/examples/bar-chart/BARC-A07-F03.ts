import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A07-F03',
  title: 'Label offset',
  description: 'Distance between bar and label.',
  expectedBehavior: 'Labels float 12px above.',
  code: '  dataLabels: { offset: 12 },',
  props: { dataLabels: { offset: 12 } },
});

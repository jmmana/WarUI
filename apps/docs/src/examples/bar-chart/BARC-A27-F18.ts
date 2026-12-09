import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A27-F18',
  title: 'Custom Label and Tooltip Templates',
  description: 'A label function and a sanitized HTML tooltip template.',
  expectedBehavior:
    'Labels and tooltip follow the templates; inserted values are escaped.',
  code: "  showValues: true, dataLabels: { template: ({ value }) => `${value} EUR` }, tooltipOptions: { template: '<b>{category}</b>: {value}' },",
  props: {
    showValues: true,
    dataLabels: { template: ({ value }) => `${value} EUR` },
    tooltipOptions: { template: '<b>{category}</b>: {value}' },
  },
});

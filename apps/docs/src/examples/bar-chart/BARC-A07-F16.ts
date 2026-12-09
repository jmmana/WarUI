import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A07-F16',
  title: 'Stacked segment labels',
  description: 'Label some segments only.',
  expectedBehavior: 'Sales segments are labelled, costs are not.',
  code: "  series: [{ key: 'sales' }, { key: 'costs', dataLabels: false }], stacked: true, showValues: true,",
  props: {
    series: [{ key: 'sales' }, { key: 'costs', dataLabels: false }],
    stacked: true,
    showValues: true,
  },
});

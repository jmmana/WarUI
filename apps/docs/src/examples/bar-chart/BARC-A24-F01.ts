import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A24-F01',
  title: 'Bar and Line Combination on a Shared Category Axis',
  description: 'Bars and a line on the same categories.',
  expectedBehavior: 'The line points sit at the centre of each band.',
  code: "  combo: { series: [{ type: 'line', key: 'costs', label: 'Costs' }] }, legend: true,",
  props: {
    combo: { series: [{ type: 'line', key: 'costs', label: 'Costs' }] },
    legend: true,
  },
});

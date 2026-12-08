import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A02-F19',
  title: 'Missing values',
  description: 'Missing values give their slot away.',
  expectedBehavior: 'Feb has one centred bar.',
  code: "  data: [{ month: 'Jan', sales: 40, costs: 20 }, { month: 'Feb', sales: 60, costs: null }], series: twoSeries, collapseEmptySlots: true,",
  props: {
    data: [
      { month: 'Jan', sales: 40, costs: 20 },
      { month: 'Feb', sales: 60, costs: null },
    ],
    series: twoSeries,
    collapseEmptySlots: true,
  },
});

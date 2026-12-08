import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A10-F20',
  title: 'Column hit area',
  description: 'The whole band reacts, however small the bar.',
  expectedBehavior: 'Hover or click anywhere above the tiny January bar.',
  code: "  data: [{ month: 'Jan', sales: 1 }, { month: 'Feb', sales: 78 }, { month: 'Mar', sales: 2 }], interaction: { hit: 'column' }, onEvent: 'war-bar-click',",
  props: {
    data: [
      { month: 'Jan', sales: 1 },
      { month: 'Feb', sales: 78 },
      { month: 'Mar', sales: 2 },
    ],
    interaction: { hit: 'column' },
    onEvent: 'war-bar-click',
  },
});

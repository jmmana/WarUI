import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A06-F02',
  title: 'Category grid lines',
  description: 'Category grid lines.',
  expectedBehavior: 'Dashed separators sit between the categories.',
  code: "  gridLines: { category: { visible: true, position: 'between', dash: 'dashed' } },",
  props: {
    gridLines: {
      category: { visible: true, position: 'between', dash: 'dashed' },
    },
  },
});

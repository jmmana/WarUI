import { barChartExample, months } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A01-F10',
  title: 'Outer Margin and Auto Margin for Labels',
  description: 'Margins around the plot, with room for long labels.',
  expectedBehavior: 'The plot keeps the outer margin and fits the labels.',
  code: "  orientation: 'horizontal', padding: { left: 20, right: 40, top: 20, bottom: 20 }, data: months.map((m) => ({ ...m, month: `${m.month} recurring revenue` })),",
  props: {
    orientation: 'horizontal',
    padding: { left: 20, right: 40, top: 20, bottom: 20 },
    data: months.map((m) => ({ ...m, month: `${m.month} recurring revenue` })),
  },
});

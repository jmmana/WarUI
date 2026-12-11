import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A01-F10',
  title: 'Unsorted and repeated x',
  description: 'Sort, keep the input order, or reject.',
  expectedBehavior: 'Choosing sort puts the points in x order.',
  code: "  dataOptions: { xOrder: 'sort' },",
  props: {
    data: [
      { x: 3, y: 5 },
      { x: 1, y: 2 },
      { x: 2, y: 9 },
    ],
    categoryKey: 'x',
    series: [{ yField: 'y', name: 'y' }],
    dataOptions: { xOrder: 'input' },
    setup: (chart, target) => {
      for (const order of ['sort', 'input', 'reject'] as const)
        button(target, order, () => {
          chart.dataOptions = { xOrder: order };
        });
    },
  },
});

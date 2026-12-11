import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A02-F15',
  title: 'Remove a series',
  description: 'removeSeries frees its palette slot.',
  expectedBehavior: 'The cost series disappears.',
  code: "  chart.removeSeries('cost');",
  props: {
    series: [
      { id: 'net', yField: 'net', name: 'Net' },
      { id: 'cost', yField: 'cost', name: 'Cost' },
    ],
    setup: (chart, target) => {
      button(target, 'Remove cost', () => chart.removeSeries('cost'));
    },
  },
});

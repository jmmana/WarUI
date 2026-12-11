import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A02-F26',
  title: 'Reorder series',
  description: 'By method or Alt+Arrow in the legend.',
  expectedBehavior: 'The legend order and draw order change.',
  code: "  chart.moveSeries('cost', 0);",
  props: {
    series: [
      { id: 'net', yField: 'net', name: 'Net' },
      { id: 'cost', yField: 'cost', name: 'Cost' },
    ],
    setup: (chart, target) => {
      button(target, 'Cost first', () => chart.moveSeries('cost', 0));
      button(target, 'Net first', () => chart.moveSeries('net', 0));
    },
  },
});

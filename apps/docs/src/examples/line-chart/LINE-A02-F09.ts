import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A02-F09',
  title: 'Show and hide series',
  description: 'Declarative and imperative visibility.',
  expectedBehavior: 'The buttons hide and show Cost.',
  code: "  chart.hideSeries('cost');",
  props: {
    series: [
      { id: 'net', yField: 'net', name: 'Net' },
      { id: 'cost', yField: 'cost', name: 'Cost' },
    ],
    setup: (chart, target) => {
      button(target, 'Hide cost', () => chart.hideSeries('cost'));
      button(target, 'Show cost', () => chart.showSeries('cost'));
    },
  },
});

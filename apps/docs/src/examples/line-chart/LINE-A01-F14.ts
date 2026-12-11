import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A01-F14',
  title: 'Immutable data',
  description:
    'The chart never mutates your array and updates on a new reference.',
  expectedBehavior:
    'The source stays the same after rendering; a new array updates the chart.',
  code: '  chart.data = [...chart.data, row];',
  props: {
    setup: (chart, target) => {
      button(target, 'Add a month', () => {
        chart.data = [
          ...chart.data,
          { month: 'Next', net: 90000, cost: 50000 },
        ];
      });
    },
  },
});

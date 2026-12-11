import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A01-F17',
  title: 'Append, prepend and cap',
  description: 'Live data without rebuilding the dataset.',
  expectedBehavior:
    'Each click adds a point and the oldest ones are dropped at the cap.',
  code: '  chart.appendPoints([row]);',
  props: {
    data: [
      { month: 'Jan', net: 5 },
      { month: 'Feb', net: 7 },
    ],
    series: [{ yField: 'net' }],
    dataOptions: { maxPoints: 6 },
    setup: (chart, target) => {
      let n = 0;
      button(target, 'Append', () => {
        chart.appendPoints([{ month: 'P' + ++n, net: 5 + (n % 5) * 3 }]);
      });
      button(target, 'Prepend', () => {
        chart.prependPoints([{ month: 'B' + ++n, net: 4 }]);
      });
    },
  },
});

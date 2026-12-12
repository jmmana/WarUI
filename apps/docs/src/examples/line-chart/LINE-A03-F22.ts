import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A03-F22',
  title: 'Clamp smoothed curves',
  description: 'Splines stay inside the data extent.',
  expectedBehavior: 'Without clamp the curve overshoots.',
  code: '  clamp: true,',
  props: {
    series: [
      { id: 'net', yField: 'net', name: 'Net', curve: 'natural', clamp: false },
    ],
    setup: (chart, target) => {
      button(target, 'Clamp on', () =>
        chart.updateSeries('net', { clamp: true }),
      );
      button(target, 'Clamp off', () =>
        chart.updateSeries('net', { clamp: false }),
      );
    },
  },
});

import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A03-F05',
  title: 'Cardinal spline',
  description: 'Tension trades smoothness for tightness.',
  expectedBehavior: 'Tension 0 is loose, 1 is straight.',
  code: "  series: [{ yField: 'net', curve: 'cardinal', tension: 0.5 }],",
  props: {
    series: [
      { id: 'net', yField: 'net', name: 'Net', curve: 'cardinal', tension: 0 },
    ],
    setup: (chart, target) => {
      for (const t of [0, 0.5, 1])
        button(target, 'Tension ' + t, () =>
          chart.updateSeries('net', { tension: t }),
        );
    },
  },
});

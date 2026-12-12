import { lineChartExample, note } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A02-F10',
  title: 'Legend toggles series',
  description: 'Click or press Enter or Space on a legend item.',
  expectedBehavior:
    'The cancelable war-series-toggle event reports the change.',
  code: "  chart.addEventListener('war-series-toggle', (e) => e.preventDefault());",
  props: {
    series: [
      { id: 'net', yField: 'net', name: 'Net' },
      { id: 'cost', yField: 'cost', name: 'Cost' },
    ],
    setup: (chart, target) => {
      const out = note(target, 'toggle a legend item');
      chart.addEventListener('war-series-toggle', (e) =>
        out(JSON.stringify((e as CustomEvent).detail)),
      );
    },
  },
});

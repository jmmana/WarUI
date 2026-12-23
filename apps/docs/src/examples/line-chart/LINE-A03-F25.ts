import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A03-F25',
  title: 'Forced colours',
  description: 'Lines adapt to Windows high contrast mode.',
  expectedBehavior:
    'Each series has its own dash; forced-colors mode uses the system text colour.',
  code: '  accessibility: { autoDashPatterns: true },',
  props: {
    setup: (chart) => {
      chart.accessibility = { autoDashPatterns: true };
      chart.series = [
        { yField: 'net', name: 'Net' },
        { yField: 'cost', name: 'Cost' },
      ];
    },
  },
});

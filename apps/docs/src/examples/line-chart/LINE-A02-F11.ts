import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A02-F11',
  title: 'Isolate a series',
  description: 'Show one series and restore the rest.',
  expectedBehavior: 'Isolate hides everything but Net; Restore brings it back.',
  code: "  chart.isolate('net'); chart.restoreIsolation();",
  props: {
    series: [
      { id: 'net', yField: 'net', name: 'Net' },
      { id: 'cost', yField: 'cost', name: 'Cost' },
    ],
    setup: (chart, target) => {
      button(target, 'Isolate net', () => chart.isolate('net'));
      button(target, 'Restore', () => chart.restoreIsolation());
    },
  },
});

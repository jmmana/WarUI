import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A05-F22',
  title: 'Keyboard point and series navigation',
  description: 'Arrows move points, up and down switch series.',
  expectedBehavior:
    'A focus ring marks the point and a live region announces it.',
  code: '  /* focus the chart and use the arrow keys */',
  props: {
    series: [
      { yField: 'net', name: 'Net' },
      { yField: 'cost', name: 'Cost' },
    ],
    setup: (chart, target) => {},
  },
});

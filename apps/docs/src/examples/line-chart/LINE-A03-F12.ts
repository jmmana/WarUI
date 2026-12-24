import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A03-F12',
  title: 'Dash offset and flow',
  description: 'Animated dashes honour reduced motion.',
  expectedBehavior: 'The dashes move along the line; the button pauses them.',
  code: "  stroke: { dash: 'dashed', flow: { speed: 30 } },",
  props: {
    series: [
      {
        yField: 'net',
        name: 'Net',
        stroke: { dash: 'dashed', flow: { speed: 30 }, width: 3 },
      },
    ],
    setup: (chart, target) => {},
  },
});

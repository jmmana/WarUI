import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A03-F03',
  title: 'Colour and opacity',
  description: 'Any CSS colour or token, plus opacity.',
  expectedBehavior: 'The line uses a theme token at 60 percent.',
  code: "  series: [{ yField: 'net', color: 'var(--war-color-success)', stroke: { opacity: 0.6 } }],",
  props: {
    series: [
      {
        yField: 'net',
        name: 'Net',
        color: 'var(--war-color-success)',
        stroke: { opacity: 0.6 },
      },
    ],
    setup: (chart, target) => {},
  },
});

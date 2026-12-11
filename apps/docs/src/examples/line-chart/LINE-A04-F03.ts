import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F03',
  title: 'Fill colour',
  description: 'The fill may differ from the stroke.',
  expectedBehavior: 'A success tinted fill under a primary line.',
  code: "  area: { color: 'var(--war-color-success)' },",
  props: {
    series: [
      {
        yField: 'net',
        name: 'Net',
        color: 'var(--war-color-primary)',
        area: { color: 'var(--war-color-success)', opacity: 0.3 },
      },
    ],
    setup: (chart, target) => {},
  },
});

import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A03-F16',
  title: 'Horizontal gradient',
  description: 'Colour stops along the line.',
  expectedBehavior: 'The colour changes from left to right.',
  code: '  stroke: { gradient: [{ offset: 0, color: a }, { offset: 1, color: b }] },',
  props: {
    series: [
      {
        yField: 'net',
        name: 'Net',
        stroke: {
          width: 4,
          gradient: [
            { offset: 0, color: 'var(--war-color-primary)' },
            { offset: 1, color: 'var(--war-color-danger)' },
          ],
        },
      },
    ],
    setup: (chart, target) => {},
  },
});

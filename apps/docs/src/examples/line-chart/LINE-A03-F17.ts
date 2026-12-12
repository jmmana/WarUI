import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A03-F17',
  title: 'Value gradient',
  description: 'Colour mapped to the y value.',
  expectedBehavior: 'High values are warmer than low ones.',
  code: '  stroke: { valueGradient: [{ value: 40000, color: a }, { value: 130000, color: b }] },',
  props: {
    series: [
      {
        yField: 'net',
        name: 'Net',
        stroke: {
          width: 4,
          valueGradient: [
            { value: 40000, color: 'var(--war-color-primary)' },
            { value: 130000, color: 'var(--war-color-danger)' },
          ],
        },
      },
    ],
    setup: (chart, target) => {},
  },
});

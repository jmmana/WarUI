import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A03-F17',
  title: 'Value gradient',
  description:
    'Colour mapped to the y value; with `valueLegend` the legend shows the same colour scale with its end values.',
  expectedBehavior:
    'High values are warmer than low ones, and the legend says from where to where.',
  code: '  stroke: { valueLegend: true, valueGradient: [{ value: 40000, color: a }, { value: 130000, color: b }] },',
  props: {
    series: [
      {
        yField: 'net',
        name: 'Net',
        stroke: {
          width: 4,
          valueLegend: true,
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

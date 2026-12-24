import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F06',
  title: 'Multi-stop gradient with angle',
  description:
    'Any direction and several stops. Without units, angle keeps its 2.0.0 meaning (90, top to bottom); with units, 0 is bottom to top, clockwise, default 180. Colour by value needs another cue, such as the axis labels or the tooltip value, and a colour-blind safe palette.',
  expectedBehavior: 'A diagonal three-stop gradient.',
  code: '  area: { gradient: { angle: 45, stops: [...] } },',
  props: {
    series: [
      {
        yField: 'net',
        name: 'Net',
        area: {
          opacity: 0.5,
          gradient: {
            angle: 45,
            stops: [
              { offset: 0, color: 'var(--war-color-primary)' },
              { offset: 0.5, color: 'var(--war-color-warning)' },
              { offset: 1, color: 'var(--war-color-danger)' },
            ],
          },
        },
      },
    ],
    setup: (chart, target) => {},
  },
});

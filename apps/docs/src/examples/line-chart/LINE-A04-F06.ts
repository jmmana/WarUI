import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F06',
  title: 'Multi-stop gradient with angle',
  description: 'Any direction and several stops.',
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

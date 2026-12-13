import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A03-F13',
  title: 'Line caps',
  description: 'butt, round or square.',
  expectedBehavior: 'Caps show on dashes.',
  code: "  stroke: { cap: 'round' },",
  props: {
    series: [
      {
        id: 'net',
        yField: 'net',
        name: 'Net',
        stroke: { dash: [10, 8], width: 8 },
      },
    ],
    setup: (chart, target) => {
      for (const c of ['butt', 'round', 'square'] as const)
        button(target, c, () =>
          chart.updateSeries('net', {
            stroke: { dash: [10, 8], width: 8, cap: c },
          }),
        );
    },
  },
});

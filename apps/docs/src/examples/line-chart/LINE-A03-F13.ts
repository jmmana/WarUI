import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A03-F13',
  title: 'Line caps',
  description:
    'butt, round or square. Round and square caps reach past the end points; `clip: true` cuts them at the edges of the plot area.',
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
      let cap: 'butt' | 'round' | 'square' = 'butt';
      let clip = false;
      const draw = () =>
        chart.updateSeries('net', {
          stroke: { dash: [10, 8], width: 8, cap, clip },
        });
      for (const c of ['butt', 'round', 'square'] as const)
        button(target, c, () => {
          cap = c;
          draw();
        });
      button(target, 'Clip on/off', () => {
        clip = !clip;
        draw();
      });
    },
  },
});

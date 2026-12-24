import {
  button,
  lineChartExample,
  note,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A03-F10',
  title: 'All interpolation modes',
  description:
    'Switch one dataset between modes. The line morphs for the animation duration (not with reduced motion) and `war-curve-change` says which curve it left and took.',
  expectedBehavior: 'Each button redraws the same data with another curve.',
  code: "  chart.curve = 'natural';",
  props: {
    setup: (chart, target) => {
      const say = note(target);
      chart.addEventListener('war-curve-change', (event) => {
        const { seriesId, from, to } = (event as CustomEvent).detail;
        say(`${seriesId}: ${from} → ${to}`);
      });
      for (const c of [
        'linear',
        'monotoneX',
        'cardinal',
        'natural',
        'stepBefore',
        'stepAfter',
        'stepMiddle',
      ] as const)
        button(target, c, () => {
          chart.curve = c;
        });
    },
  },
});

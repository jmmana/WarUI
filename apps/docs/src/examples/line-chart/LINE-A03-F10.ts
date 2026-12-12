import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A03-F10',
  title: 'All interpolation modes',
  description: 'Switch one dataset between modes.',
  expectedBehavior: 'Each button redraws the same data with another curve.',
  code: "  chart.curve = 'natural';",
  props: {
    setup: (chart, target) => {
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

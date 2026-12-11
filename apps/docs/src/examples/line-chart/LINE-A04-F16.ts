import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F16',
  title: 'Fill follows the curve',
  description: 'Fill edges use the same interpolation.',
  expectedBehavior: 'Switch the curve; the fill follows.',
  code: "  curve: 'natural',",
  props: {
    series: [{ id: 'net', yField: 'net', name: 'Net', area: true }],
    setup: (chart, target) => {
      for (const c of ['linear', 'monotoneX', 'natural', 'stepAfter'] as const)
        button(target, c, () => chart.updateSeries('net', { curve: c }));
    },
  },
});

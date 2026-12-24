import { button, lineChartExample } from '../../lib/line-chart-example.js';
import { createOvershootBadge } from '../../lib/line-chart-overshoot.js';

const jump = [20, 20, 20, 90, 90, 90].map((net, i) => ({
  month: `${i + 1}`,
  net,
}));

export default lineChartExample({
  featureId: 'LINE-A03-F22',
  title: 'Clamp smoothed curves',
  description:
    'With `clamp`, natural and cardinal splines stay inside the data extent; the other curves already do.',
  expectedBehavior:
    'Without clamp the curve overshoots and a warning shows; clamping removes both.',
  code: '  series: [{ yField: "net", curve: "natural", clamp: true }],',
  props: {
    data: jump,
    series: [{ id: 'net', yField: 'net', name: 'Net', curve: 'natural' }],
    setup: (chart, target) => {
      createOvershootBadge(chart, target);
      button(target, 'Clamp on', () =>
        chart.updateSeries('net', { clamp: true }),
      );
      button(target, 'Clamp off', () =>
        chart.updateSeries('net', { clamp: false }),
      );
    },
  },
});

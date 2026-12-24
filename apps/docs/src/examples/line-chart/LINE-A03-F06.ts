import { button, lineChartExample } from '../../lib/line-chart-example.js';
import { createOvershootBadge } from '../../lib/line-chart-overshoot.js';

/** A flat series with one jump, which a natural spline swings past. */
const jump = [20, 20, 20, 90, 90, 90].map((net, i) => ({
  month: `${i + 1}`,
  net,
}));

export default lineChartExample({
  featureId: 'LINE-A03-F06',
  title: 'Natural cubic spline',
  description:
    'Zero curvature at both ends. The curve can swing past the data; the badge says so. Budget: 10,000 points without markers draw within 1 second.',
  expectedBehavior:
    'A smooth curve through every point, with a warning while it overshoots.',
  code: "  curve: 'natural',",
  props: {
    data: jump,
    series: [{ yField: 'net', name: 'Net' }],
    curve: 'natural',
    setup: (chart, target) => {
      createOvershootBadge(chart, target);
      button(target, 'Add noise', () => {
        chart.data = jump.map((row, i) => ({
          ...row,
          net: row.net + ((i * 37) % 23) - 11,
        }));
      });
      button(target, 'No noise', () => {
        chart.data = jump;
      });
    },
  },
});

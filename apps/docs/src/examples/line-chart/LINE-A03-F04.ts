import {
  button,
  lineChartExample,
  monthly,
  note,
  twoMeasures,
  usd,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A03-F04',
  title: 'Monotone interpolation',
  description: 'A smooth curve that never overshoots.',
  expectedBehavior:
    'The curve passes through every point and never leaves the range of two neighbours.',
  code: "  curve: 'monotoneX',",
  props: {
    curve: 'monotoneX',
    series: [{ yField: 'net', name: 'Net sales' }],
    setup: (chart, target) => {
      button(target, 'linear', () => {
        chart.curve = 'linear';
      });
      button(target, 'monotoneX', () => {
        chart.curve = 'monotoneX';
      });
    },
  },
});

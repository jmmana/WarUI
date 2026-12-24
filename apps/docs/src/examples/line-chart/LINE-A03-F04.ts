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
  description:
    'A smooth curve that never overshoots. With `orientation: "horizontal"` the categories run down the side (a vertically oriented line chart) and `monotoneY` does the same across. That orientation draws lines, markers, one value axis with its title and `min`/`max`, the tooltip, legend and both renderers; it does not draw area or band fills, `stroke.ranges`, threshold, bands, gradients or `segment()`, marker shapes, stacking, a second axis, time or log axes, or label rotation (a warning says so in development).',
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
      button(target, 'Vertical (monotoneY)', () => {
        chart.yAxis = { title: 'USD', min: 0 };
        chart.orientation = 'horizontal';
        chart.curve = 'monotoneY';
      });
      button(target, 'Upright', () => {
        chart.orientation = 'vertical';
        chart.curve = 'monotoneX';
      });
    },
  },
});

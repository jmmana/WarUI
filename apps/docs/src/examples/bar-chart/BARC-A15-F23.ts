import {
  barChartExample,
  twoSeries,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A15-F23',
  title: 'Unstyled Mode',
  description: '`unstyled` drops the decoration; keyboard and ARIA stay.',
  expectedBehavior:
    'Bars use the current color until the sample stylesheet restyles them.',
  code: "  series: twoSeries,\n  setup: (chart, target) => {\n    chart.unstyled = true;\n    button(target, 'Toggle unstyled', () => (chart.unstyled = !chart.unstyled));\n  },",
  props: {
    series: twoSeries,
    setup: (chart, target) => {
      chart.unstyled = true;
      button(
        target,
        'Toggle unstyled',
        () => (chart.unstyled = !chart.unstyled),
      );
    },
  },
});

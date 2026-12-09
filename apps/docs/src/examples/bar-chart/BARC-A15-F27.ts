import {
  barChartExample,
  months,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A15-F27',
  title: 'Motion Tokens and Reduced Motion',
  description:
    'Motion tokens set duration and easing; reduced motion turns it off.',
  expectedBehavior: 'Data changes animate with the token timing.',
  code: "  style: { '--war-barchart-transition-duration': '900ms', '--war-barchart-transition-easing': 'ease-in-out', '--war-barchart-theme-transition-duration': '600ms' },\n  appearance: { theme: 'light' },\n  setup: (chart, target) => {\n    button(target, 'New data', () => (chart.data = months.map((m) => ({ ...m, sales: 110 - m.sales }))));\n    button(target, 'Switch theme', () => (chart.appearance = { theme: chart.dataset.warTheme === 'dark' ? 'light' : 'dark' }));\n    button(target, 'No motion', () => (chart.noAnimation = true));\n  },",
  props: {
    style: {
      '--war-barchart-transition-duration': '900ms',
      '--war-barchart-transition-easing': 'ease-in-out',
      '--war-barchart-theme-transition-duration': '600ms',
    },
    appearance: { theme: 'light' },
    setup: (chart, target) => {
      button(
        target,
        'New data',
        () =>
          (chart.data = months.map((m) => ({ ...m, sales: 110 - m.sales }))),
      );
      button(
        target,
        'Switch theme',
        () =>
          (chart.appearance = {
            theme: chart.dataset.warTheme === 'dark' ? 'light' : 'dark',
          }),
      );
      button(target, 'No motion', () => (chart.noAnimation = true));
    },
  },
});

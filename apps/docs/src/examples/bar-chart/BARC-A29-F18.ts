import { barChartExample, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A29-F18',
  title: 'Sensitive Value Masking (Privacy Mode)',
  description: 'Mask values on screen, in tooltips and in labels.',
  expectedBehavior:
    'Privacy mode replaces every figure; bar heights still show proportions.',
  code: "  showValues: true, valueFormatter: () => '•••',\n  setup: (chart, target) => button(target, 'Toggle privacy', () => (chart.valueFormatter = chart.valueFormatter ? undefined : () => '•••')),",
  props: {
    showValues: true,
    valueFormatter: () => '•••',
    setup: (chart, target) =>
      button(
        target,
        'Toggle privacy',
        () =>
          (chart.valueFormatter = chart.valueFormatter
            ? undefined
            : () => '•••'),
      ),
  },
});

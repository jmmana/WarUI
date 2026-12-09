import { barChartExample, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A15-F07',
  title: 'Colorblind-Safe Palettes with Simulation Preview',
  description: 'The Okabe-Ito palette, with color-vision simulations.',
  expectedBehavior:
    'The series stay distinct under the grayscale preview and the published simulation.',
  code: "  series: [{ key: 'sales', label: 'Sales' }, { key: 'costs', label: 'Costs' }], legend: true, appearance: { palette: 'cb-safe' },\n  setup: (chart, target) => {\n    button(target, 'Grayscale preview', () => (chart.style.filter = chart.style.filter ? '' : 'grayscale(1)'));\n    button(target, 'Dark variant', () => (chart.appearance = { theme: 'dark', palette: 'cb-safe-dark' }));\n  },",
  props: {
    series: [
      { key: 'sales', label: 'Sales' },
      { key: 'costs', label: 'Costs' },
    ],
    legend: true,
    appearance: { palette: 'cb-safe' },
    setup: (chart, target) => {
      button(
        target,
        'Grayscale preview',
        () => (chart.style.filter = chart.style.filter ? '' : 'grayscale(1)'),
      );
      button(
        target,
        'Dark variant',
        () => (chart.appearance = { theme: 'dark', palette: 'cb-safe-dark' }),
      );
    },
  },
});

import {
  barChartExample,
  twoSeries,
  button,
  registerPalette,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A15-F08',
  title: 'Custom Palette Definition',
  description: 'A palette of your own, as a list or registered by name.',
  expectedBehavior:
    'Series take the palette colors; the registered one has a dark variant.',
  code: "  series: twoSeries, legend: true, appearance: { palette: ['rebeccapurple', 'darkorange'] },\n  setup: (chart, target) => {\n    registerPalette('brand-demo', { light: ['#0f766e', '#be185d'], dark: ['#5eead4', '#f9a8d4'] });\n    button(target, 'Registered, light', () => (chart.appearance = { theme: 'light', palette: 'brand-demo' }));\n    button(target, 'Registered, dark', () => (chart.appearance = { theme: 'dark', palette: 'brand-demo' }));\n  },",
  props: {
    series: twoSeries,
    legend: true,
    appearance: { palette: ['rebeccapurple', 'darkorange'] },
    setup: (chart, target) => {
      registerPalette('brand-demo', {
        light: ['#0f766e', '#be185d'],
        dark: ['#5eead4', '#f9a8d4'],
      });
      button(
        target,
        'Registered, light',
        () => (chart.appearance = { theme: 'light', palette: 'brand-demo' }),
      );
      button(
        target,
        'Registered, dark',
        () => (chart.appearance = { theme: 'dark', palette: 'brand-demo' }),
      );
    },
  },
});

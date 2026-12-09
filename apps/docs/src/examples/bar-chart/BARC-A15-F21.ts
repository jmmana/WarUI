import {
  barChartExample,
  twoSeries,
  note,
  button,
  getThemeTokens,
  registerTheme,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A15-F21',
  title: 'Theme Objects and Runtime Registration',
  description: 'Theme objects that extend a base, registered at run time.',
  expectedBehavior:
    'The chart takes the custom tokens and inherits the rest from dark.',
  code: "  series: twoSeries, legend: true,\n  setup: (chart, target) => {\n    registerTheme({ name: 'midnight-demo', extends: 'dark', tokens: { '--war-bar-chart-color-1': '#a78bfa', '--war-bar-chart-color-2': '#34d399' } });\n    chart.appearance = { theme: 'midnight-demo' };\n    const log = note(target);\n    button(target, 'Export as CSS', () => log(Object.entries(getThemeTokens('midnight-demo').tokens).map(([k, v]) => `${k}: ${v};`).join('\\n')));\n  },",
  props: {
    series: twoSeries,
    legend: true,
    setup: (chart, target) => {
      registerTheme({
        name: 'midnight-demo',
        extends: 'dark',
        tokens: {
          '--war-bar-chart-color-1': '#a78bfa',
          '--war-bar-chart-color-2': '#34d399',
        },
      });
      chart.appearance = { theme: 'midnight-demo' };
      const log = note(target);
      button(target, 'Export as CSS', () =>
        log(
          Object.entries(getThemeTokens('midnight-demo').tokens)
            .map(([k, v]) => `${k}: ${v};`)
            .join('\n'),
        ),
      );
    },
  },
});

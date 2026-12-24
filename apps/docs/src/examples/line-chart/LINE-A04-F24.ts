import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F24',
  title: 'Fills in forced colours',
  description:
    'Fills use system colours at low opacity. Screenshots in forced colours: docs/assets/line-chart/forced-colors-areas.png and forced-colors-range.png.',
  expectedBehavior: 'In forced-colors mode fills keep a visible tint.',
  code: '  area: true,',
  props: {
    series: [{ yField: 'net', name: 'Net', area: true }],
    setup: (chart, target) => {
      button(target, 'Toggle high contrast', () => {
        chart.a11y = { highContrast: !chart.a11y?.highContrast };
      });
      for (const mode of ['pattern', 'outline', 'none'] as const)
        button(target, mode, () => {
          chart.a11y = { highContrast: true, forcedColorsFallback: mode };
        });
    },
  },
});

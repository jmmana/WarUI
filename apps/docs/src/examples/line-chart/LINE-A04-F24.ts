import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F24',
  title: 'Fills in forced colours',
  description:
    'In forced colours, or with a11y.highContrast, each fill gets its own pattern in the system text colour and band edges are outlined. forcedColorsFallback: outline keeps only the outline; none leaves the fills as they are. Screenshots: docs/components/line-chart-forced-colors.md.',
  expectedBehavior:
    'In forced-colors mode fills are told apart by pattern, without colour.',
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

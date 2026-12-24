import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A03-F15',
  title: 'Missing values',
  description: 'Break, connect or zero.',
  expectedBehavior: 'Choose how the gap in Cost is drawn.',
  code: "  missing: 'connect',",
  props: {
    series: [{ yField: 'cost', name: 'Cost' }],
    setup: (chart, target) => {
      for (const m of ['gap', 'connect', 'zero'] as const)
        button(target, m, () => {
          chart.missing = m;
        });
      button(target, 'dotted bridge', () => {
        chart.missing = 'connect';
        chart.series = [
          {
            yField: 'cost',
            name: 'Cost',
            stroke: { maxGap: 2, gapBridgeStyle: { dash: 'dotted' } },
          },
        ];
      });
    },
  },
});

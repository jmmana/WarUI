import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F15',
  title: 'Fills and missing values',
  description: 'Break, bridge or zero.',
  expectedBehavior: 'The fill follows the missing policy.',
  code: "  missing: 'connect',",
  props: {
    series: [{ id: 'cost', yField: 'cost', name: 'Cost', area: true }],
    setup: (chart, target) => {
      for (const m of ['gap', 'connect', 'zero'] as const)
        button(target, m, () => chart.updateSeries('cost', { missing: m }));
    },
  },
});

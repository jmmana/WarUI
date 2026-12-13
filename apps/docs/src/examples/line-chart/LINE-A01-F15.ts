import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A01-F15',
  title: 'Change detection modes',
  description:
    'Detect changes by reference, shallow comparison, version or by hand.',
  expectedBehavior:
    'With manual mode only invalidate() re-reads a mutated array.',
  code: "  dataOptions: { changeDetection: 'manual' },",
  props: {
    data: [
      { month: 'Jan', net: 4, cost: 2 },
      { month: 'Feb', net: 6, cost: 3 },
    ],
    dataOptions: { changeDetection: 'manual' },
    setup: (chart, target) => {
      button(target, 'Mutate and invalidate', () => {
        (chart.data as Record<string, unknown>[]).push({
          month: 'Mar',
          net: 9,
          cost: 4,
        });
        chart.invalidate();
      });
    },
  },
});

import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A12-F25',
  title: 'Deep and wide hierarchy performance',
  description:
    'drilldown.topN keeps each level to the largest rows plus an Others bar.',
  expectedBehavior:
    "Each level shows 20 bars plus Others; drilling Others pages through the next 20 and the crumb reads 'Others (21-40)'.",
  code: "  drilldown: { enabled: true, topN: 20, othersLabel: 'Others', othersDrillable: true }",
  props: {
    data: Array.from({ length: 5000 }, (_, i) => ({
      month: `item ${i + 1}`,
      sales: 5000 - i,
    })),
    drilldown: {
      enabled: true,
      topN: 20,
      othersLabel: 'Others',
      othersDrillable: true,
    },
  },
});

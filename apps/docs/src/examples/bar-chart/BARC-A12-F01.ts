import { barChartExample, regions } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A12-F01',
  title: 'Click to drill',
  description: 'Clicking a bar with children shows them.',
  expectedBehavior: 'Click Europe; the axis rescales to its countries.',
  code: "  data: regions, drilldown: { enabled: true }, onEvent: 'war-drill-down',",
  props: {
    data: regions,
    drilldown: { enabled: true },
    onEvent: 'war-drill-down',
  },
});

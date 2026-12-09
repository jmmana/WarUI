import { barChartExample, regions } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A12-F08',
  title: 'Keyboard drill',
  description: 'Enter drills, Escape goes up; each change is announced.',
  expectedBehavior: 'Focus a bar, press Enter, then Escape.',
  code: "  data: regions, drilldown: { enabled: true }, onEvent: 'war-drill-down',",
  props: {
    data: regions,
    drilldown: { enabled: true },
    onEvent: 'war-drill-down',
  },
});

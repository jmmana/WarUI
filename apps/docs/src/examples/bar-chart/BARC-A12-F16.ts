import { barChartExample, regions } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A12-F16',
  title: 'Drillable affordance',
  description: 'Only bars with children show a pointer cursor.',
  expectedBehavior: 'Hover Europe and then Asia.',
  code: "  data: regions, drilldown: { enabled: true }, onEvent: 'war-drill-down',",
  props: {
    data: regions,
    drilldown: { enabled: true },
    onEvent: 'war-drill-down',
  },
});

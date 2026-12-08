import { barChartExample, regions } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A12-F24',
  title: 'Drill-through at leaves',
  description: 'Leaves raise war-drill-through for your detail view.',
  expectedBehavior: 'Click Asia.',
  code: "  data: regions, drilldown: { enabled: true }, onEvent: 'war-drill-through',",
  props: {
    data: regions,
    drilldown: { enabled: true },
    onEvent: 'war-drill-through',
  },
});

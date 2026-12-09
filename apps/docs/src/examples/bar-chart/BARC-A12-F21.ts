import { barChartExample, regions } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A12-F21',
  title: 'Double-click trigger',
  description: 'Keep single click for selection.',
  expectedBehavior: 'Double-click a bar to drill.',
  code: "  data: regions, drilldown: { enabled: true, trigger: 'dblclick' }, selectionMode: 'single', onEvent: 'war-drill-down',",
  props: {
    data: regions,
    drilldown: { enabled: true, trigger: 'dblclick' },
    selectionMode: 'single',
    onEvent: 'war-drill-down',
  },
});

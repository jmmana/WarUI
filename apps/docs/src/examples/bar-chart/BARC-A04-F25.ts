import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A04-F25',
  title: 'Label highlight',
  description: 'Labels follow the hovered or selected bar.',
  expectedBehavior:
    'Hover or select a bar: its label turns bold and the others fade.',
  code: "  categoryAxis: { highlightOnHover: true, dimOthers: true }, selectionMode: 'single',",
  props: {
    categoryAxis: { highlightOnHover: true, dimOthers: true },
    selectionMode: 'single',
  },
});

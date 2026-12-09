import { barChartExample, button, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A19-F14',
  title: 'Category Overflow: Scroll Mode with Minimum Bar Thickness',
  description: 'Bars keep a minimum thickness and the categories scroll.',
  expectedBehavior: 'The value axis and legend stay while categories move.',
  code: "  data: days, categoryAxis: { minBandWidth: 44 },\n  setup: (chart, target) => button(target, 'Go to D30', () => chart.scrollCategoryIntoView('D30')),",
  props: {
    data: days,
    categoryAxis: { minBandWidth: 44 },
    setup: (chart, target) =>
      button(target, 'Go to D30', () => chart.scrollCategoryIntoView('D30')),
  },
});

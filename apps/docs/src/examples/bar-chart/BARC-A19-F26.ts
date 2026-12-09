import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A19-F26',
  title: 'Layout Budget Debug Overlay',
  description: 'A debug overlay explains the layout decisions.',
  expectedBehavior:
    'Hidden elements are listed with the reason; `getLayoutState()` returns the same.',
  code: "  series: twoSeries, legend: true, height: 220, valueAxis: { title: 'EUR' }, categoryAxis: { title: 'Month' },\n  responsive: { minPlotSize: { height: 160 }, debug: true },",
  props: {
    series: twoSeries,
    legend: true,
    height: 220,
    valueAxis: { title: 'EUR' },
    categoryAxis: { title: 'Month' },
    responsive: { minPlotSize: { height: 160 }, debug: true },
  },
});

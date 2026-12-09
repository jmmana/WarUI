import {
  barChartExample,
  twoSeries,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A19-F13',
  title: 'Priority-Based Element Hiding Under Space Pressure',
  description: 'Elements leave in priority order when the plot gets small.',
  expectedBehavior:
    'Narrow or lower the chart: the debug list shows what left and why.',
  code: "  series: twoSeries, legend: true, grid: true, toolbar: true, valueAxis: { title: 'EUR' }, categoryAxis: { title: 'Month' },\n  responsive: { minPlotSize: { width: 300, height: 200 }, neverHide: ['grid'], debug: true },\n  setup: (chart, target) => {\n    for (const height of [380, 280, 220]) button(target, `Height ${height}`, () => (chart.height = height));\n  },",
  props: {
    series: twoSeries,
    legend: true,
    grid: true,
    toolbar: true,
    valueAxis: { title: 'EUR' },
    categoryAxis: { title: 'Month' },
    responsive: {
      minPlotSize: { width: 300, height: 200 },
      neverHide: ['grid'],
      debug: true,
    },
    setup: (chart, target) => {
      for (const height of [380, 280, 220])
        button(target, `Height ${height}`, () => (chart.height = height));
    },
  },
});

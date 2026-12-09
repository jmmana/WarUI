import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A08-F24',
  title: 'Own legend API',
  description: 'Buttons outside the chart drive the series.',
  expectedBehavior:
    'Isolate, toggle and restore series without the built-in legend.',
  code: "  series: twoSeries, buttons: [['Only costs', (chart) => chart.isolateSeries('Costs')], ['Toggle sales', (chart) => chart.toggleSeries('Sales')], ['Highlight costs', (chart) => chart.highlightSeries('Costs')], ['Show all', (chart) => chart.showAllSeries()]],",
  props: {
    series: twoSeries,
    buttons: [
      ['Only costs', (chart) => chart.isolateSeries('Costs')],
      ['Toggle sales', (chart) => chart.toggleSeries('Sales')],
      ['Highlight costs', (chart) => chart.highlightSeries('Costs')],
      ['Show all', (chart) => chart.showAllSeries()],
    ],
  },
});

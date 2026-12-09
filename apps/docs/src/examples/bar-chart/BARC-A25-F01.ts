import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A25-F01',
  title: 'Uncontrolled Mode with defaultState',
  description: '`defaultState` seeds the chart once, then the chart owns it.',
  expectedBehavior:
    'Costs starts hidden; legend and bar clicks change it freely.',
  code: "  series: twoSeries, legend: true, selectionMode: 'multiple',\n  stateOptions: { defaultState: { hidden: ['Costs'], selected: ['Feb|Sales'] } },",
  props: {
    series: twoSeries,
    legend: true,
    selectionMode: 'multiple',
    stateOptions: {
      defaultState: { hidden: ['Costs'], selected: ['Feb|Sales'] },
    },
  },
});

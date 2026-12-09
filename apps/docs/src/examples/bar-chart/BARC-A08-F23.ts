import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A08-F23',
  title: 'Controlled visibility',
  description: 'The host owns the hidden series.',
  expectedBehavior:
    'Clicking the legend does nothing; the buttons set what is hidden.',
  code: "  series: twoSeries, legend: { controlled: true }, hiddenSeries: ['Costs'], buttons: [['Show all', (chart) => { chart.hiddenSeries = []; }], ['Hide sales', (chart) => { chart.hiddenSeries = ['Sales']; }]],",
  props: {
    series: twoSeries,
    legend: { controlled: true },
    hiddenSeries: ['Costs'],
    buttons: [
      [
        'Show all',
        (chart) => {
          chart.hiddenSeries = [];
        },
      ],
      [
        'Hide sales',
        (chart) => {
          chart.hiddenSeries = ['Sales'];
        },
      ],
    ],
  },
});

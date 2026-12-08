import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A08-F25',
  title: 'Shared legend state',
  description: 'Charts of one link group hide series together.',
  expectedBehavior:
    'This chart and any other with the same linkGroup toggle together.',
  code: "  series: twoSeries, legend: true, linkGroup: 'legend-demo', buttons: [['Add linked chart', (chart) => { const copy = chart.cloneNode(); Object.assign(copy, { data: chart.data, series: chart.series, categoryKey: 'month', legend: true, linkGroup: 'legend-demo', hiddenSeries: chart.hiddenSeries }); chart.after(copy); }]],",
  props: {
    series: twoSeries,
    legend: true,
    linkGroup: 'legend-demo',
    buttons: [
      [
        'Add linked chart',
        (chart) => {
          const copy = chart.cloneNode();
          Object.assign(copy, {
            data: chart.data,
            series: chart.series,
            categoryKey: 'month',
            legend: true,
            linkGroup: 'legend-demo',
            hiddenSeries: chart.hiddenSeries,
          });
          chart.after(copy);
        },
      ],
    ],
  },
});

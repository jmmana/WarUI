import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A10-F25',
  title: 'Linked charts',
  description: 'Charts of a link group share hover and selection.',
  expectedBehavior: 'Add the linked chart, then hover or select on either one.',
  code: "  selectionMode: 'single', linkGroup: 'select-demo', buttons: [['Add linked chart', (chart) => { const copy = chart.cloneNode(); Object.assign(copy, { data: chart.data, categoryKey: 'month', valueKey: 'costs', selectionMode: 'single', linkGroup: 'select-demo' }); chart.after(copy); }]],",
  props: {
    selectionMode: 'single',
    linkGroup: 'select-demo',
    buttons: [
      [
        'Add linked chart',
        (chart) => {
          const copy = chart.cloneNode();
          Object.assign(copy, {
            data: chart.data,
            categoryKey: 'month',
            valueKey: 'costs',
            selectionMode: 'single',
            linkGroup: 'select-demo',
          });
          chart.after(copy);
        },
      ],
    ],
  },
});

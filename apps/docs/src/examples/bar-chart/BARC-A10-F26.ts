import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A10-F26',
  title: 'Receive a filter',
  description: 'Another view can dim or hide categories.',
  expectedBehavior:
    'The buttons dim or hide everything outside February and March.',
  code: "  buttons: [['Dim others', (chart) => { chart.interaction = { externalFilter: { categories: ['Feb', 'Mar'] } }; }], ['Hide others', (chart) => { chart.interaction = { externalFilter: { categories: ['Feb', 'Mar'], mode: 'hide' } }; }], ['Clear', (chart) => { chart.interaction = undefined; }]],",
  props: {
    buttons: [
      [
        'Dim others',
        (chart) => {
          chart.interaction = {
            externalFilter: { categories: ['Feb', 'Mar'] },
          };
        },
      ],
      [
        'Hide others',
        (chart) => {
          chart.interaction = {
            externalFilter: { categories: ['Feb', 'Mar'], mode: 'hide' },
          };
        },
      ],
      [
        'Clear',
        (chart) => {
          chart.interaction = undefined;
        },
      ],
    ],
  },
});

import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A10-F16',
  title: 'Selection across updates',
  description: 'Keys survive new data and missing ones are dropped.',
  expectedBehavior:
    'Select April, then drop it: the selection empties; sorting keeps it.',
  code: "  selectionMode: 'multiple', interaction: { pruneSelection: true }, onEvent: 'war-selection-change', buttons: [['Sort', (chart) => { chart.sort = { by: 'value' }; }], ['Drop April', (chart) => { chart.data = chart.data.slice(0, 3); }]],",
  props: {
    selectionMode: 'multiple',
    interaction: { pruneSelection: true },
    onEvent: 'war-selection-change',
    buttons: [
      [
        'Sort',
        (chart) => {
          chart.sort = { by: 'value' };
        },
      ],
      [
        'Drop April',
        (chart) => {
          chart.data = chart.data.slice(0, 3);
        },
      ],
    ],
  },
});

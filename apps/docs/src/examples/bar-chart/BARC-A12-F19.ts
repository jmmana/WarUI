import { barChartExample, regions } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A12-F19',
  title: 'Deep links',
  description: 'The drill path is a string array.',
  expectedBehavior: 'Press the button to jump to Europe / Spain.',
  code: "  data: regions, drilldown: { enabled: true }, buttons: [['Open Europe / Spain', (c) => { void c.setDrillPath(['Europe', 'Spain']); }]],",
  props: {
    data: regions,
    drilldown: { enabled: true },
    buttons: [
      [
        'Open Europe / Spain',
        (c) => {
          void c.setDrillPath(['Europe', 'Spain']);
        },
      ],
    ],
  },
});

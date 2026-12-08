import { barChartExample, regions } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A12-F23',
  title: 'Refresh while drilled',
  description: 'New data keeps you on the same level.',
  expectedBehavior:
    'Drill into Europe, then refresh: values change, level stays.',
  code: "  data: regions, drilldown: { enabled: true }, buttons: [['Refresh data', (c) => { c.data = JSON.parse(JSON.stringify(c.data).replaceAll('\"sales\":', '\"sales\":1')); }]],",
  props: {
    data: regions,
    drilldown: { enabled: true },
    buttons: [
      [
        'Refresh data',
        (c) => {
          c.data = JSON.parse(
            JSON.stringify(c.data).replaceAll('"sales":', '"sales":1'),
          );
        },
      ],
    ],
  },
});

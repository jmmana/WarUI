import { barChartExample, regions } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A12-F06',
  title: 'Drill from code',
  description: 'drillDown(), drillTo() and getDrillPath().',
  expectedBehavior: 'Press the buttons.',
  code: "  data: regions, drilldown: { enabled: true }, buttons: [['Open America', (c) => { void c.drillDown('America'); }], ['Root', (c) => c.drillTo(0)]],",
  props: {
    data: regions,
    drilldown: { enabled: true },
    buttons: [
      [
        'Open America',
        (c) => {
          void c.drillDown('America');
        },
      ],
      ['Root', (c) => c.drillTo(0)],
    ],
  },
});

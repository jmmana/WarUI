import { barChartExample, regions } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A12-F03',
  title: 'Drill up',
  description: 'A Back button and drillUp().',
  expectedBehavior: 'Drill in, then press Back, Escape or the button below.',
  code: "  data: regions, drilldown: { enabled: true }, onEvent: 'war-drill-up', buttons: [['drillUp()', (c) => { void c.drillUp(); }]],",
  props: {
    data: regions,
    drilldown: { enabled: true },
    onEvent: 'war-drill-up',
    buttons: [
      [
        'drillUp()',
        (c) => {
          void c.drillUp();
        },
      ],
    ],
  },
});

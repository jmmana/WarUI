import { barChartExample, regions } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A12-F07',
  title: 'Cancel a drill',
  description: 'war-before-drill-down can be cancelled.',
  expectedBehavior: 'Turn the lock on, then click a bar: nothing happens.',
  code: "  data: regions, drilldown: { enabled: true }, onEvent: 'war-drill-down', buttons: [['Lock drilling', (c) => c.addEventListener('war-before-drill-down', (e) => e.preventDefault())]],",
  props: {
    data: regions,
    drilldown: { enabled: true },
    onEvent: 'war-drill-down',
    buttons: [
      [
        'Lock drilling',
        (c) =>
          c.addEventListener('war-before-drill-down', (e) =>
            e.preventDefault(),
          ),
      ],
    ],
  },
});

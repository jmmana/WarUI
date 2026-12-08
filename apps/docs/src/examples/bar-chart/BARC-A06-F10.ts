import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A06-F10',
  title: 'Average line',
  description: 'Average line.',
  expectedBehavior: 'The mean is recomputed when the data changes.',
  code: "  statLines: [{ type: 'mean', label: 'Average' }], onEvent: 'war-stat-lines-computed', buttons: [['Raise April', (c) => { c.data = [...c.data.slice(0, 3), { month: 'Apr', sales: 200 }]; }]],",
  props: {
    statLines: [{ type: 'mean', label: 'Average' }],
    onEvent: 'war-stat-lines-computed',
    buttons: [
      [
        'Raise April',
        (c) => {
          c.data = [...c.data.slice(0, 3), { month: 'Apr', sales: 200 }];
        },
      ],
    ],
  },
});

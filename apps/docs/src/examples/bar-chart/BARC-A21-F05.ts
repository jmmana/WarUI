import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A21-F05',
  title: 'Update values by key',
  description: 'Update values by key.',
  expectedBehavior: 'Existing bars change in place.',
  code: "  onEvent: 'war-values-updated', buttons: [['Jan +10', (c) => c.updateValues([{ month: 'Jan', sales: 10 }], 'increment')], ['Jan = 5', (c) => c.updateValues([{ month: 'Jan', sales: 5 }])]],",
  props: {
    onEvent: 'war-values-updated',
    buttons: [
      [
        'Jan +10',
        (c) => c.updateValues([{ month: 'Jan', sales: 10 }], 'increment'),
      ],
      ['Jan = 5', (c) => c.updateValues([{ month: 'Jan', sales: 5 }])],
    ],
  },
});

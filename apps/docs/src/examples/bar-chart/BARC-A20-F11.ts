import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A20-F11',
  title: 'Keyed transactions',
  description: 'Keyed transactions.',
  expectedBehavior: 'Add, update and remove rows by key.',
  code: "  pipeline: { getRowId: (row) => row.month }, onEvent: 'war-transaction-applied', buttons: [['Add May', (c) => c.applyTransaction({ add: [{ month: 'May', sales: 55 }] })], ['Update Jan', (c) => c.applyTransaction({ update: [{ month: 'Jan', sales: 90 }] })], ['Remove Feb', (c) => c.applyTransaction({ remove: [{ month: 'Feb' }] })]],",
  props: {
    pipeline: { getRowId: (row) => row.month },
    onEvent: 'war-transaction-applied',
    buttons: [
      [
        'Add May',
        (c) => c.applyTransaction({ add: [{ month: 'May', sales: 55 }] }),
      ],
      [
        'Update Jan',
        (c) => c.applyTransaction({ update: [{ month: 'Jan', sales: 90 }] }),
      ],
      ['Remove Feb', (c) => c.applyTransaction({ remove: [{ month: 'Feb' }] })],
    ],
  },
});

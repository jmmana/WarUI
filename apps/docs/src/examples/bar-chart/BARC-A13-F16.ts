import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A13-F16',
  title: 'Transactions',
  description: 'Transactions.',
  expectedBehavior: 'Two changes are undone with one step.',
  code: "  editing: { enabled: true,  }, buttons: [['Shift 10 to Feb', (c) => c.transaction(async () => { await c.setValue('Jan', undefined, 32); await c.setValue('Feb', undefined, 88); })], ['Undo', (c) => c.undo()]],",
  props: {
    editing: { enabled: true },
    buttons: [
      [
        'Shift 10 to Feb',
        (c) =>
          c.transaction(async () => {
            await c.setValue('Jan', undefined, 32);
            await c.setValue('Feb', undefined, 88);
          }),
      ],
      ['Undo', (c) => c.undo()],
    ],
  },
});

import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A02-F06',
  'Single-unit ranges (start equals end)',
  'Allows or disallows committing a range where start equals end, rendering a dedicated single endpoint state.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'range';
      s.allowSingleUnitRange = true;
      s.show();
      await s.updateComplete;
      demo.button('Toggle allowSingleUnitRange', async () => {
        s.allowSingleUnitRange = !s.allowSingleUnitRange;
        await s.updateComplete;
        log(`allowSingleUnitRange=${String(s.allowSingleUnitRange)}`);
      });
    },
    code: `picker.selectionMode = 'range';
picker.allowSingleUnitRange = false;`,
  },
);

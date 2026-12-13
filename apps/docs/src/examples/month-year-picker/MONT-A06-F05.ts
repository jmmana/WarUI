import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A06-F05',
  'Disable future periods (disableFuture)',
  'Disables every month after the current month, and combined with disablePast leaves only the current month selectable.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.disableFuture = true;
      s.referenceDate = '2025-05';
      s.show();
      await s.updateComplete;
    },
    code: `<war-month-year-picker disable-future reference-date="2025-05"></war-month-year-picker>`,
  },
);

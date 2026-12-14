import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A01-F03',
  'Month-year pair selection (default mode)',
  'Default mode combining a year header with a 12-month grid; stepping the year updates viewYear without emitting valueChange.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.viewYear = 2025;
      await s.updateComplete;
      demo.button('Select April 2026', async () => {
        s.selectPeriod({ mode: 'month-year', year: 2026, month: 4 });
        await s.updateComplete;
        log(JSON.stringify(s.getValue()));
      });
    },
    code: `picker.viewYear = 2025;
picker.selectPeriod({ mode: 'month-year', year: 2026, month: 4 });`,
  },
);

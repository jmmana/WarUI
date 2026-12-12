import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A01-F04',
  'Quarter selection',
  'Renders four quarter cells per year with optional month-span hints and ISO start/end boundaries.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.mode = 'quarter';
      s.viewYear = 2025;
      s.showPeriodHints = true;
      await s.updateComplete;
      demo.button('Select Q1 2025', async () => {
        s.selectPeriod({ mode: 'quarter', year: 2025, quarter: 1 });
        await s.updateComplete;
        log(JSON.stringify(s.getValue()));
      });
      demo.button('Toggle hints', async () => {
        s.showPeriodHints = !s.showPeriodHints;
        s.show();
        await s.updateComplete;
      });
    },
    code: `picker.mode = 'quarter';
picker.showPeriodHints = true;
picker.selectPeriod({ mode: 'quarter', year: 2025, quarter: 1 });`,
  },
);

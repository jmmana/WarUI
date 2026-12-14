import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A01-F01',
  'Single month selection (month-only mode)',
  'Lets the user pick a month of the year with no year attached using a 12-cell grid with configurable column counts.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.mode = 'month';
      s.monthGridColumns = 4;
      s.clearable = true;
      await s.updateComplete;
      demo.button('Pick March', async () => {
        s.selectPeriod({ mode: 'month', month: 3 });
        await s.updateComplete;
        log(JSON.stringify(s.getValue()));
      });
      demo.button('Toggle 6 cols', async () => {
        s.monthGridColumns = s.monthGridColumns === 6 ? 4 : 6;
        s.show();
        await s.updateComplete;
      });
    },
    code: `picker.mode = 'month';
picker.monthGridColumns = 4;
picker.selectPeriod({ mode: 'month', month: 3 });`,
  },
);

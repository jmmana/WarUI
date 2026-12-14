import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A01-F07',
  'Fiscal year naming convention',
  'Switches between end-year and start-year fiscal labelling and supports custom fiscalYearLabelFormatter without altering selection dates.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.mode = 'fiscal';
      s.viewYear = 2026;
      s.fiscalYearStartMonth = 7;
      s.fiscalYearNaming = 'end';
      s.selectPeriod({ mode: 'fiscal', fiscalYear: 2026, fiscalPeriod: 1 });
      await s.updateComplete;
      demo.button('Toggle start/end naming', async () => {
        s.fiscalYearNaming = s.fiscalYearNaming === 'end' ? 'start' : 'end';
        await s.updateComplete;
        log(JSON.stringify(s.getValue()));
      });
    },
    code: `picker.mode = 'fiscal';
picker.fiscalYearStartMonth = 7;
picker.fiscalYearNaming = 'start';`,
  },
);

import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A01-F06',
  'Fiscal period selection with configurable fiscal year',
  'Supports configurable fiscalYearStartMonth and fiscalGranularity (month, quarter, half).',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.mode = 'fiscal';
      s.viewYear = 2026;
      s.fiscalYearStartMonth = 7;
      s.fiscalGranularity = 'month';
      await s.updateComplete;
      demo.button('Select FY2026 P1', async () => {
        s.selectPeriod({ mode: 'fiscal', fiscalYear: 2026, fiscalPeriod: 1 });
        await s.updateComplete;
        log(JSON.stringify(s.getValue()));
      });
      demo.button('Switch to Quarter', async () => {
        s.fiscalGranularity = 'quarter';
        s.show();
        await s.updateComplete;
      });
    },
    code: `picker.mode = 'fiscal';
picker.fiscalYearStartMonth = 7;
picker.fiscalGranularity = 'month';`,
  },
);

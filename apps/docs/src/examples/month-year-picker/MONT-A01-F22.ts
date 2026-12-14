import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A01-F22',
  'Programmatic selection API',
  'Provides selectPeriod(), getValue(), stepPeriod(n), and setMode() for imperative control.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.defaultValue = '2025-11';
      await s.updateComplete;
      demo.button('Step +1', async () => {
        s.stepPeriod(1);
        await s.updateComplete;
        log(JSON.stringify(s.getValue()));
      });
      demo.button('Step -1', async () => {
        s.stepPeriod(-1);
        await s.updateComplete;
        log(JSON.stringify(s.getValue()));
      });
    },
    code: `picker.selectPeriod({ mode: 'month-year', year: 2025, month: 11 });
picker.stepPeriod(1); // 2025-12`,
  },
);

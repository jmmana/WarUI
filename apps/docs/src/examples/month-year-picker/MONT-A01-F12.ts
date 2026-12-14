import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A01-F12',
  'Value conversion strategy on mode switch',
  'Configures how the current value behaves when switching modes: convert, clear, or keep-pending.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.defaultValue = { mode: 'month-year', year: 2025, month: 5 };
      s.modeSwitchValueStrategy = 'convert';
      await s.updateComplete;
      demo.button('Convert May 2025 to Quarter', async () => {
        s.setMode('quarter');
        await s.updateComplete;
        log(JSON.stringify(s.getValue()));
      });
    },
    code: `picker.modeSwitchValueStrategy = 'convert';
picker.selectPeriod({ mode: 'month-year', year: 2025, month: 5 });
picker.setMode('quarter'); // 2025-Q2`,
  },
);

import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A06-F15',
  'Keyboard focus policy for disabled cells',
  'Configures arrow-key navigation to either land on disabled cells for discovery ("focusable") or skip them ("skip").',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.blackoutPeriods = ['2025-02', '2025-03'];
      s.disabledFocusMode = 'skip';
      s.show();
      await s.updateComplete;
    },
    code: `<war-month-year-picker disabled-focus-mode="skip"></war-month-year-picker>`,
  },
);

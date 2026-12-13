import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A06-F10',
  'Blackout list of specific periods',
  'Disables specific months via declarative blackoutPeriods ("YYYY-MM" or { year, month }) with a distinct blackout state and non-color cue.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.blackoutPeriods = ['2025-08', '2025-12'];
      s.show();
      await s.updateComplete;
    },
    code: `picker.blackoutPeriods = ['2025-08', '2025-12'];`,
  },
);

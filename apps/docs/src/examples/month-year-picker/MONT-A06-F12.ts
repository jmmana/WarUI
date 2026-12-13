import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A06-F12',
  'Recurring blackout rules',
  'Applies declarative recurrence rules (months or everyNMonths) across every year without enumerating dates.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.blackoutRules = [{ months: [12], label: 'Year-end close' }];
      s.show();
      await s.updateComplete;
    },
    code: `picker.blackoutRules = [{ months: [12], label: 'Year-end close' }];`,
  },
);

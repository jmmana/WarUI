import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A06-F01',
  'Minimum bound (min)',
  'Sets the earliest selectable month/year (inclusive), disabling earlier cells with aria-disabled="true".',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2024;
      s.min = '2024-03';
      s.value = '2024-06';
      s.show();
      await s.updateComplete;
    },
    code: `<war-month-year-picker min="2024-03" value="2024-06"></war-month-year-picker>`,
  },
);

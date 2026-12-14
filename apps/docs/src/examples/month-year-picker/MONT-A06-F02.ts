import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A06-F02',
  'Maximum bound (max)',
  'Sets the latest selectable month/year (inclusive), disabling later cells and handling min == max and min > max.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.max = '2025-03';
      s.defaultValue = '2025-01';
      s.show();
      await s.updateComplete;
    },
    code: `<war-month-year-picker max="2025-03" default-value="2025-01"></war-month-year-picker>`,
  },
);

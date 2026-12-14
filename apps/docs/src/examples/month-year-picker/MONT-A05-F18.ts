import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A05-F18',
  'Skip fully disabled pages when navigating',
  'Skips over years where every month is disabled so Previous/Next jump directly to the next available year.',
  {
    setup: async (demo) => {
      const { s } = demo;
      const enabled = new Set([2019, 2022, 2025]);
      s.viewYear = 2019;
      s.minDate = '2019-01';
      s.maxDate = '2025-12';
      s.skipDisabledPages = true;
      s.isDateDisabled = (year) => !enabled.has(year);
      s.show();
      await s.updateComplete;
    },
    code: `picker.skipDisabledPages = true; picker.isDateDisabled = (y) => ![2019, 2022, 2025].includes(y);`,
  },
);

import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A06-F08',
  'isYearDisabled callback',
  'Disables entire years and cascades their disabled state and reason to all 12 months while short-circuiting isMonthDisabled.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.startView = 'year';
      s.viewYear = 2019;
      s.isYearDisabled = (year) =>
        year === 2018 || year === 2019
          ? { disabled: true, reason: 'Archived fiscal year' }
          : false;
      s.show();
      await s.updateComplete;
    },
    code: `picker.isYearDisabled = (y) => y === 2018 || y === 2019 ? { disabled: true, reason: 'Archived fiscal year' } : false;`,
  },
);

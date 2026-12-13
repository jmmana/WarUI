import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A05-F06',
  'Min and max bounds disable navigation',
  'Disables Previous/Next navigation buttons at minDate/maxDate boundaries and clamps fast-jump to the nearest in-range page.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.minDate = '2018-01';
      s.maxDate = '2025-12';
      s.showFastNav = true;
      s.show();
      await s.updateComplete;
    },
    code: `<war-month-year-picker min-date="2018-01" max-date="2025-12" show-fast-nav></war-month-year-picker>`,
  },
);

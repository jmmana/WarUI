import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A05-F03',
  'Fast-jump buttons',
  'Adds outer double-chevron fast-jump buttons that step by 10 years in month view (or custom fastNavStep) and clamp at bounds.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.showFastNav = true;
      s.show();
      await s.updateComplete;
    },
    code: `<war-month-year-picker show-fast-nav></war-month-year-picker>`,
  },
);

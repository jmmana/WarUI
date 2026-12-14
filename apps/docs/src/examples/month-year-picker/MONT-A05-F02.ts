import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A05-F02',
  'View-aware step size for previous and next',
  'Steps by 1 year in month view, 1 decade in year view, and 1 century in decade view, with per-view overrides via navigationStep.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.startView = 'year';
      s.yearsPerPage = 10;
      s.navigationStep = { year: 5 };
      s.show();
      await s.updateComplete;
    },
    code: `picker.startView = 'year'; picker.navigationStep = { year: 5 };`,
  },
);

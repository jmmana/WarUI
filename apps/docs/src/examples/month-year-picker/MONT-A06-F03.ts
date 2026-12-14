import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A06-F03',
  'Bound-aware navigation and hiding of out-of-range years',
  'Disables prev/next buttons at min/max edges and optionally omits out-of-range years from the DOM via hideOutOfRange.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.startView = 'year';
      s.viewYear = 2022;
      s.yearsPerPage = 10;
      s.min = '2020-01';
      s.max = '2026-12';
      s.hideOutOfRange = true;
      s.show();
      await s.updateComplete;
    },
    code: `<war-month-year-picker start-view="year" min="2020-01" max="2026-12" hide-out-of-range></war-month-year-picker>`,
  },
);

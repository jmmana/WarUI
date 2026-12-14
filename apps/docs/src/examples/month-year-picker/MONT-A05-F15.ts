import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A05-F15',
  'Paged scrolling with snap',
  'Snaps the scroll container to one year per page in horizontal or vertical orientation and emits war-navigate kind:"scroll".',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.yearListMode = 'paged';
      s.pageOrientation = 'horizontal';
      s.show();
      await s.updateComplete;
    },
    code: `<war-month-year-picker year-list-mode="paged" page-orientation="horizontal"></war-month-year-picker>`,
  },
);

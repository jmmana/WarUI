import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A05-F04',
  'Clickable header zooms out',
  'Clicking the header button zooms out one level (month -> year -> decade) up to maxView, or renders plain text when headerZoom=false.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.maxView = 'decade';
      s.show();
      await s.updateComplete;
    },
    code: `<war-month-year-picker max-view="decade" header-zoom></war-month-year-picker>`,
  },
);

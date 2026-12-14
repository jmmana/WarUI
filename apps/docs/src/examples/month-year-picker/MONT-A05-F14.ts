import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A05-F14',
  'Infinite scrolling year list',
  'Renders a continuous vertical year list with sticky year headers, buffered loading (war-load-range), and range end markers.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.yearListMode = 'infinite';
      s.infiniteBuffer = 2;
      s.minDate = '2020-01';
      s.maxDate = '2030-12';
      s.show();
      await s.updateComplete;
    },
    code: `<war-month-year-picker year-list-mode="infinite" infinite-buffer="2" min-date="2020-01" max-date="2030-12"></war-month-year-picker>`,
  },
);

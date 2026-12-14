import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A05-F17',
  'Virtualized rendering for long year ranges',
  'Renders only visible pages plus 2 * infiniteBuffer across thousand-year spans while preserving aria-rowcount and aria-rowindex.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.yearListMode = 'infinite';
      s.virtualize = true;
      s.infiniteBuffer = 2;
      s.minDate = '1000-01';
      s.maxDate = '2100-12';
      s.show();
      await s.updateComplete;
    },
    code: `<war-month-year-picker year-list-mode="infinite" virtualize min-date="1000-01" max-date="2100-12"></war-month-year-picker>`,
  },
);

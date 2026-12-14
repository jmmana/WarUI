import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A04-F23',
  'Grid Layout Configuration',
  'Configures column counts per view (e.g. 2 columns for narrow month drawers) with matching vertical keyboard navigation.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.columnsByView = { month: 2, year: 3 };
      s.show();
      await s.updateComplete;
    },
    code: `picker.columnsByView = { month: 2, year: 3 };`,
  },
);

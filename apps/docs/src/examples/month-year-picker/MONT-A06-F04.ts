import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A06-F04',
  'Disable past periods (disablePast)',
  'Disables every month before the current month (keeping the current month selectable) and merges with min.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.disablePast = true;
      s.referenceDate = '2025-05';
      s.show();
      await s.updateComplete;
    },
    code: `<war-month-year-picker disable-past reference-date="2025-05"></war-month-year-picker>`,
  },
);

import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A06-F06',
  'Reference date and time zone for relative constraints',
  'Evaluates disablePast/disableFuture relative to an explicit referenceDate in a configured IANA timeZone.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.disablePast = true;
      s.referenceDate = new Date('2025-05-31T20:00:00Z');
      s.timeZone = 'Asia/Tokyo';
      s.show();
      await s.updateComplete;
    },
    code: `picker.disablePast = true; picker.referenceDate = new Date('2025-05-31T20:00:00Z'); picker.timeZone = 'Asia/Tokyo';`,
  },
);

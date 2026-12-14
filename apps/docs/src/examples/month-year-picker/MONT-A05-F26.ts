import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A05-F26',
  'Screen-reader announcements for navigation',
  'Announces settled navigation changes via a polite aria-atomic live region, debouncing rapid paging and staying silent on canceled navigation.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.announceNavigation = true;
      s.messages = { navAnnouncement: 'Showing year {year}' };
      s.show();
      await s.updateComplete;
    },
    code: `<war-month-year-picker announce-navigation></war-month-year-picker>`,
  },
);

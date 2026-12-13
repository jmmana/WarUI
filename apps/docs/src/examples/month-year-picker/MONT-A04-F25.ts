import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A04-F25',
  'Live Region Announcements for View Changes',
  'Announces view and period transitions in a polite live region with customizable announcement formatting.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.announcementFormat = ({ view, label }) => `Showing ${view} view for ${label}`;
      s.show();
      await s.updateComplete;
    },
    code: `picker.announcementFormat = ({ view, label }) => \`Showing \${view} view for \${label}\`;`,
  },
);

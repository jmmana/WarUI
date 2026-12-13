import { defineMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default defineMonthYearPickerExample({
  id: 'MONT-A04-F25',
  title: 'Live Region Announcements for View Changes',
  description:
    'Announces view and period transitions in a polite live region with customizable announcement formatting.',
  props: {
    inline: true,
    viewYear: 2025,
    announcementFormat: ({ view, label }) => `Showing ${view} view for ${label}`,
  },
});

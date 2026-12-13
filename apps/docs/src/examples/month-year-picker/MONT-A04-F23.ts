import { defineMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default defineMonthYearPickerExample({
  id: 'MONT-A04-F23',
  title: 'Grid Layout Configuration',
  description:
    'Configures column counts per view (e.g. 2 columns for narrow month drawers) with matching vertical keyboard navigation.',
  props: {
    inline: true,
    viewYear: 2025,
    columnsByView: { month: 2, year: 4 },
  },
});

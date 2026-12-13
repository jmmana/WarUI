import { defineMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default defineMonthYearPickerExample({
  id: 'MONT-A04-F21',
  title: 'Custom Header Label Per View',
  description:
    'Customizes header labels per view with sanitization and safe fallback while preserving drill-up behavior.',
  props: {
    inline: true,
    viewYear: 2024,
    headerFormat: (ctx) =>
      ctx.view === 'month'
        ? `FY${ctx.periodStart}`
        : `${ctx.periodStart}–${ctx.periodEnd}`,
  },
});

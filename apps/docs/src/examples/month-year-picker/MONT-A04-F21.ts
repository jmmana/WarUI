import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A04-F21',
  'Custom Header Label Per View',
  'Customizes header labels per view with sanitization and safe fallback while preserving drill-up behavior.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2024;
      s.headerFormat = (ctx) =>
        ctx.view === 'month'
          ? `FY${ctx.periodStart}`
          : `${ctx.periodStart}–${ctx.periodEnd}`;
      s.show();
      await s.updateComplete;
    },
    code: `picker.headerFormat = (ctx) => ctx.view === 'month' ? \`FY\${ctx.periodStart}\` : \`\${ctx.periodStart}–\${ctx.periodEnd}\`;`,
  },
);

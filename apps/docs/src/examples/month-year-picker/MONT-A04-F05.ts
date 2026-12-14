import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A04-F05',
  'Drill-Down by Cell Selection',
  'Clicking a non-deepest cell drills down into that period and emits war-view-change with reason "drill-down" without emitting value-change.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.startView = 'year';
      s.show();
      await s.updateComplete;
      demo.button('Drill down to 2026', async () => {
        await s.drillDown(2026);
        await s.updateComplete;
        log(`view=${s.getView()}, year=${s.viewYear}`);
      });
    },
    code: `picker.startView = 'year';
await picker.drillDown(2026);`,
  },
);

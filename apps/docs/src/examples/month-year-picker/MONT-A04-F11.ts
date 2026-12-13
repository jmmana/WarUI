import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A04-F11',
  'Adjacent-Period Filler Cells',
  'Renders muted leading/trailing adjacent-period cells when showAdjacentPeriods is enabled, emitting war-view-navigate before drill-down.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.startView = 'year';
      s.yearsPerPage = 10;
      s.showAdjacentPeriods = true;
      s.show();
      await s.updateComplete;
      demo.button('Toggle showAdjacentPeriods', async () => {
        s.showAdjacentPeriods = !s.showAdjacentPeriods;
        await s.updateComplete;
        log(`showAdjacentPeriods=${String(s.showAdjacentPeriods)}`);
      });
    },
    code: `picker.startView = 'year';
picker.showAdjacentPeriods = true;`,
  },
);

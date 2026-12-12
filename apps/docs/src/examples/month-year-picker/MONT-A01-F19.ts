import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A01-F19',
  'Drill-down view vs selection mode',
  'Separates the active selection mode from the current drill-down view (month, year, decade) with allowDrillUp control.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.allowDrillUp = true;
      s.show();
      await s.updateComplete;
      demo.button('Toggle allowDrillUp', async () => {
        s.allowDrillUp = !s.allowDrillUp;
        await s.updateComplete;
        log(`allowDrillUp=${String(s.allowDrillUp)}`);
      });
    },
    code: `picker.allowDrillUp = true;
picker.view = 'year';`,
  },
);

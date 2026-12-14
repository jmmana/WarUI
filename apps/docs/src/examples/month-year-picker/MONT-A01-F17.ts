import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A01-F17',
  'Period boundaries in valueChange payload',
  'Emits inclusive or exclusive ISO start/end boundaries and exposes getPeriodRange() (null in month-only mode).',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.rangeEndInclusive = true;
      s.selectPeriod({ mode: 'month-year', year: 2024, month: 2 });
      await s.updateComplete;
      demo.button('Toggle inclusive/exclusive', async () => {
        s.rangeEndInclusive = !s.rangeEndInclusive;
        await s.updateComplete;
        log(JSON.stringify(s.getPeriodRange()));
      });
    },
    code: `picker.rangeEndInclusive = false;
picker.selectPeriod({ mode: 'month-year', year: 2024, month: 2 });
picker.getPeriodRange(); // { start: '2024-02-01', end: '2024-03-01', inclusive: false }`,
  },
);

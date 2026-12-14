import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A02-F16',
  'Clear and restart a range',
  'Provides clearRange() and validated setRange() APIs, and restarts a new range when clicking any cell on a completed span.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'range';
      s.clearable = true;
      s.setRange({
        start: { year: 2025, month: 1 },
        end: { year: 2025, month: 4 },
      });
      s.show();
      await s.updateComplete;
      demo.button('Clear range', async () => {
        s.clearRange();
        await s.updateComplete;
        log(`range=${String(s.getRangeValue())}`);
      });
    },
    code: `picker.clearRange();
picker.setRange({ start: { year: 2025, month: 1 }, end: { year: 2025, month: 4 } });`,
  },
);

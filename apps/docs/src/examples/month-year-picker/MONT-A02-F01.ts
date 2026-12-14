import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A02-F01',
  'Basic month range selection',
  'Selects a start and end month in two clicks, highlighting all months in-range and emitting war-range-commit.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'range';
      s.granularity = 'month';
      s.viewYear = 2024;
      s.show();
      await s.updateComplete;
      demo.button('Commit Mar–Aug 2024', async () => {
        s.setRange({
          start: { year: 2024, month: 3 },
          end: { year: 2024, month: 8 },
        });
        await s.updateComplete;
        log(JSON.stringify(s.getRangeValue()));
      });
    },
    code: `picker.selectionMode = 'range';
picker.granularity = 'month';
picker.setRange({ start: { year: 2024, month: 3 }, end: { year: 2024, month: 8 } });`,
  },
);

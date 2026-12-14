import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A02-F15',
  'Controlled value and range events',
  'Emits war-range-start-change, war-range-change, and war-range-commit in deterministic order while keeping controlled rangeValue bound.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'range';
      s.rangeValue = {
        start: { year: 2025, month: 2 },
        end: { year: 2025, month: 4 },
      };
      s.show();
      await s.updateComplete;
      demo.button('Update controlled range', async () => {
        s.rangeValue = {
          start: { year: 2025, month: 6 },
          end: { year: 2025, month: 9 },
        };
        await s.updateComplete;
        log(JSON.stringify(s.getRangeValue()));
      });
    },
    code: `picker.selectionMode = 'range';
picker.rangeValue = { start: { year: 2025, month: 2 }, end: { year: 2025, month: 4 } };`,
  },
);

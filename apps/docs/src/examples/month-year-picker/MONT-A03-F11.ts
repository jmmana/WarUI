import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A03-F11',
  'Summary display with overflow count',
  'Keeps field height constant via chips-with-overflow (+N badge) or summaryTemplate.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'multiple';
      s.displayMode = 'chips-with-overflow';
      s.maxVisibleChips = 2;
      s.defaultMultiValue = ['2025-01', '2025-02', '2025-03', '2025-04', '2025-05'];
      await s.updateComplete;
      demo.button('Toggle summary mode', async () => {
        s.displayMode =
          s.displayMode === 'summary' ? 'chips-with-overflow' : 'summary';
        await s.updateComplete;
        log(`displayMode=${s.displayMode}`);
      });
    },
    code: `picker.displayMode = 'chips-with-overflow';
picker.maxVisibleChips = 2;`,
  },
);

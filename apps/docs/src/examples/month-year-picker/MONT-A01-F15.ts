import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A01-F15',
  'Clearable selection and nullable value',
  'Shows a clear button when clearable is true and a value is selected, resetting to null without changing mode.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.defaultMode = 'quarter';
      s.defaultValue = '2025-Q2';
      s.clearable = true;
      await s.updateComplete;
      demo.button('Clear()', async () => {
        s.clear();
        await s.updateComplete;
        log(`value=${String(s.getValue())}, mode=${s.getMode()}`);
      });
    },
    code: `picker.clearable = true;
picker.clear(); // emits war-value-change with null`,
  },
);

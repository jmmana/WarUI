import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A02-F04',
  'Auto-swap when the end is picked before the start',
  'Automatically swaps reversed endpoints so committed ranges always satisfy start <= end and emits war-range-swapped.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'range';
      s.reverseSelection = 'swap';
      s.show();
      await s.updateComplete;
      demo.button('Pick Aug then Mar', async () => {
        s.shadowRoot
          ?.querySelector<HTMLButtonElement>(".myp-cell[data-range-key='2025-08']")
          ?.click();
        await s.updateComplete;
        s.shadowRoot
          ?.querySelector<HTMLButtonElement>(".myp-cell[data-range-key='2025-03']")
          ?.click();
        await s.updateComplete;
        log(JSON.stringify(s.getRangeValue()));
      });
    },
    code: `picker.selectionMode = 'range';
picker.reverseSelection = 'swap';`,
  },
);

import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A03-F16',
  'Shift-click to add a contiguous run',
  'Adds a contiguous run between the last anchor and the Shift-clicked cell, skipping disabled items and truncating at maxSelections.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'multiple';
      s.shiftRangeSelect = true;
      s.show();
      await s.updateComplete;
      demo.button('Anchor Feb + Shift-click May', async () => {
        s.shadowRoot
          ?.querySelector<HTMLButtonElement>(".myp-cell[data-multi-key='2025-02']")
          ?.click();
        await s.updateComplete;
        s.shadowRoot
          ?.querySelector<HTMLButtonElement>(".myp-cell[data-multi-key='2025-05']")
          ?.dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: true }));
        await s.updateComplete;
        log(JSON.stringify(s.getSelection()));
      });
    },
    code: `picker.selectionMode = 'multiple';
picker.shiftRangeSelect = true;`,
  },
);

import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A03-F10',
  'Remove values via chip dismiss and Backspace',
  'Dismisses selected chips via their remove button or Backspace key while respecting enforced minSelections.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'multiple';
      s.defaultMultiValue = ['2025-01', '2025-02', '2025-03'];
      s.chipRemovable = true;
      s.backspaceRemoves = true;
      await s.updateComplete;
      demo.button('Dismiss first chip', async () => {
        s.shadowRoot?.querySelector<HTMLButtonElement>('.myp-chip-remove')?.click();
        await s.updateComplete;
        log(JSON.stringify(s.getSelection()));
      });
    },
    code: `picker.selectionMode = 'multiple';
picker.chipRemovable = true;
picker.backspaceRemoves = true;`,
  },
);

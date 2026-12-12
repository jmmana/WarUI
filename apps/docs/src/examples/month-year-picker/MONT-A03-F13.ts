import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A03-F13',
  'Clear all selections',
  'Clears all removable selections in one atomic change event while preserving locked or disabled preselected values.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'multiple';
      s.clearable = true;
      s.clearButtonPlacement = 'header';
      s.defaultMultiValue = ['2025-01', '2025-02', '2025-03'];
      s.lockedValues = ['2025-01'];
      s.show();
      await s.updateComplete;
      demo.button('Clear all', async () => {
        s.clearSelection();
        await s.updateComplete;
        log(JSON.stringify(s.getSelection()));
      });
    },
    code: `picker.clearable = true;
picker.lockedValues = ['2025-01'];
picker.clearSelection();`,
  },
);

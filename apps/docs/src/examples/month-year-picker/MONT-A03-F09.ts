import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A03-F09',
  'Chip display of selected values',
  'Renders one chip per selected value with configurable chipVariant and automatic year disambiguation across multiple years.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'multiple';
      s.displayMode = 'chips';
      s.chipVariant = 'filled';
      s.defaultMultiValue = ['2025-01', '2025-04'];
      await s.updateComplete;
      demo.button('Add Feb 2026', async () => {
        s.selectValues(['2026-02']);
        await s.updateComplete;
        log(JSON.stringify(s.getSelection()));
      });
    },
    code: `picker.selectionMode = 'multiple';
picker.displayMode = 'chips';
picker.chipVariant = 'filled';`,
  },
);

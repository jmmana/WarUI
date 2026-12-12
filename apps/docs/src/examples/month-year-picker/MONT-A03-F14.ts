import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A03-F14',
  'Select all visible months or years',
  'Adds a tri-state Select all control that skips disabled cells, truncates chronologically at maxSelections, and preserves locked values on deselect.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'multiple';
      s.showSelectAll = true;
      s.show();
      await s.updateComplete;
      demo.button('Toggle selectAll()', async () => {
        s.selectAll();
        await s.updateComplete;
        log(JSON.stringify(s.getSelection()));
      });
    },
    code: `picker.selectionMode = 'multiple';
picker.showSelectAll = true;
picker.selectAll();`,
  },
);

import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A03-F08',
  'Minimum selection count',
  'Enforces minSelections in validate or prevent-deselect mode, disabling Clear all when enforced.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'multiple';
      s.defaultMultiValue = ['2025-01', '2025-02'];
      s.minSelections = 2;
      s.minEnforcement = 'prevent-deselect';
      s.clearable = true;
      s.show();
      await s.updateComplete;
      demo.button('Check validity', () => {
        log(JSON.stringify(s.validity));
      });
    },
    code: `picker.selectionMode = 'multiple';
picker.minSelections = 2;
picker.minEnforcement = 'prevent-deselect';`,
  },
);

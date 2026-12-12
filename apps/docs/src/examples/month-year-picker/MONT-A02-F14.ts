import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A02-F14',
  'Disabled months inside a span',
  'Blocks or allows ranges spanning disabledMonths, exposing spanned disabled months in war-range-commit when allowed.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'range';
      s.disabledMonths = [{ year: 2025, month: 5 }];
      s.disabledInRange = 'block';
      s.show();
      await s.updateComplete;
      demo.button('Toggle block/allow', async () => {
        s.disabledInRange = s.disabledInRange === 'block' ? 'allow' : 'block';
        await s.updateComplete;
        log(`disabledInRange=${s.disabledInRange}`);
      });
    },
    code: `picker.selectionMode = 'range';
picker.disabledMonths = [{ year: 2025, month: 5 }];
picker.disabledInRange = 'block';`,
  },
);

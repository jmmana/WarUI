import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A01-F24',
  'Mode-specific selectable constraints',
  'Enforces minPeriod, maxPeriod, partialPeriodPolicy (allow/disable), and isPeriodDisabled consistently across all selection modes.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.mode = 'quarter';
      s.viewYear = 2023;
      s.minPeriod = '2023-02';
      s.maxPeriod = '2025-08';
      s.partialPeriodPolicy = 'allow';
      s.showModeSwitcher = true;
      s.show();
      await s.updateComplete;
      demo.button('Toggle partialPeriodPolicy', async () => {
        s.partialPeriodPolicy =
          s.partialPeriodPolicy === 'allow' ? 'disable' : 'allow';
        await s.updateComplete;
        log(`policy=${s.partialPeriodPolicy}`);
      });
    },
    code: `picker.minPeriod = '2023-02';
picker.maxPeriod = '2025-08';
picker.partialPeriodPolicy = 'disable';`,
  },
);

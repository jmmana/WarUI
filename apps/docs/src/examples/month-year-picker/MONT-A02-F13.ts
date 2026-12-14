import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A02-F13',
  'Ranges bounded by min/max dates',
  'Enforces minPeriod and maxPeriod bounds on range endpoints and disables navigation arrows at the limits.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'range';
      s.viewYear = 2025;
      s.minPeriod = '2025-03';
      s.maxPeriod = '2025-10';
      s.show();
      await s.updateComplete;
      demo.button('Try out-of-bounds Jan–May', () => {
        const ok = s.setRange({
          start: { year: 2025, month: 1 },
          end: { year: 2025, month: 5 },
        });
        log(`setRange(Jan-May) -> ${String(ok)}`);
      });
    },
    code: `picker.selectionMode = 'range';
picker.minPeriod = '2025-03';
picker.maxPeriod = '2025-10';`,
  },
);

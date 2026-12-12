import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A02-F07',
  'Minimum span length',
  'Enforces an inclusive minimum span length via minSpan and exposes isRangeValid().',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'range';
      s.minSpan = 3;
      s.show();
      await s.updateComplete;
      demo.button('Check Apr–May vs Apr–Jun', () => {
        const short = s.isRangeValid({
          start: { year: 2025, month: 4 },
          end: { year: 2025, month: 5 },
        });
        const ok = s.isRangeValid({
          start: { year: 2025, month: 4 },
          end: { year: 2025, month: 6 },
        });
        log(`Apr-May valid=${String(short)}, Apr-Jun valid=${String(ok)}`);
      });
    },
    code: `picker.selectionMode = 'range';
picker.minSpan = 3;`,
  },
);

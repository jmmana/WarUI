import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A02-F08',
  'Maximum span length',
  'Enforces an inclusive maximum span length via maxSpan, flagging overflowing controlled values without silent truncation.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'range';
      s.maxSpan = 3;
      s.show();
      await s.updateComplete;
      demo.button('Try Jan–Apr (4 months)', () => {
        const ok = s.setRange({
          start: { year: 2025, month: 1 },
          end: { year: 2025, month: 4 },
        });
        log(`setRange(4 months) -> ${String(ok)}`);
      });
    },
    code: `picker.selectionMode = 'range';
picker.maxSpan = 3;`,
  },
);

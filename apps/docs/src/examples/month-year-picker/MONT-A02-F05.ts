import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A02-F05',
  'Configurable reverse-pick behavior',
  'Supports swap, reject (with non-selectable hint and war-range-rejected), and reset policies when picking an earlier end.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'range';
      s.reverseSelection = 'reject';
      s.show();
      await s.updateComplete;
      demo.button('Cycle policy', async () => {
        const order = ['swap', 'reject', 'reset'] as const;
        const next = order[(order.indexOf(s.reverseSelection) + 1) % order.length]!;
        s.reverseSelection = next;
        await s.updateComplete;
        log(`reverseSelection=${next}`);
      });
    },
    code: `picker.selectionMode = 'range';
picker.reverseSelection = 'reject';`,
  },
);

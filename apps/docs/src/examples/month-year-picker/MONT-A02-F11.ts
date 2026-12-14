import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A02-F11',
  'Dual-panel layout',
  'Displays two consecutive year panels side-by-side with continuous cross-panel hover preview.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'range';
      s.panels = 2;
      s.show();
      await s.updateComplete;
      demo.button('Toggle 1 / 2 panels', async () => {
        s.panels = s.panels === 2 ? 1 : 2;
        await s.updateComplete;
        log(`panels=${s.panels}`);
      });
    },
    code: `picker.selectionMode = 'range';
picker.panels = 2;`,
  },
);

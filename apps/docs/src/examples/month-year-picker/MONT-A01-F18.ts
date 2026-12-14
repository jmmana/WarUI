import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A01-F18',
  'Mode-aware keyboard navigation',
  'Navigates grid cells using Arrow keys, Home/End, Ctrl+Home/Ctrl+End, Enter, and Escape with cross-year stepping and configurable quarterLayout.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.mode = 'quarter';
      s.quarterLayout = '2x2';
      s.show();
      await s.updateComplete;
      demo.button('Toggle 1x4 layout', async () => {
        s.quarterLayout = s.quarterLayout === '2x2' ? '1x4' : '2x2';
        await s.updateComplete;
        log(`quarterLayout=${s.quarterLayout}`);
      });
    },
    code: `picker.mode = 'quarter';
picker.quarterLayout = '1x4';`,
  },
);

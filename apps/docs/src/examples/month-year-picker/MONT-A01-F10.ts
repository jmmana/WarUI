import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A01-F10',
  'Built-in mode switcher control',
  'Displays a segmented mode switcher at the top or bottom of the popup with custom modeLabels.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.showModeSwitcher = true;
      s.allowedModes = ['month-year', 'quarter', 'year'];
      s.modeLabels = { 'month-year': 'Monthly', quarter: 'Quarterly', year: 'Annual' };
      s.show();
      await s.updateComplete;
      demo.button('Toggle position', async () => {
        s.modeSwitcherPosition =
          s.modeSwitcherPosition === 'top' ? 'bottom' : 'top';
        await s.updateComplete;
        log(`position=${s.modeSwitcherPosition}`);
      });
    },
    code: `picker.showModeSwitcher = true;
picker.allowedModes = ['month-year', 'quarter', 'year'];
picker.modeLabels = { 'month-year': 'Monthly', quarter: 'Quarterly' };`,
  },
);

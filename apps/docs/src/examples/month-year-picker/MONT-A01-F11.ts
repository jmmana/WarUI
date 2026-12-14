import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A01-F11',
  'Restricting allowed modes',
  'Limits mode transitions to allowedModes, emitting war-mode-rejected on disallowed requests and auto-switching if the active mode is removed.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.allowedModes = ['month-year', 'quarter'];
      s.showModeSwitcher = true;
      await s.updateComplete;
      demo.button('Try disallowed fiscal mode', () => {
        const ok = s.setMode('fiscal');
        log(`setMode('fiscal') -> ${String(ok)}, active=${s.getMode()}`);
      });
    },
    code: `picker.allowedModes = ['month-year', 'quarter'];
picker.setMode('fiscal'); // false, emits war-mode-rejected`,
  },
);

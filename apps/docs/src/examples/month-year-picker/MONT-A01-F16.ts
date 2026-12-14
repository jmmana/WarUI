import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A01-F16',
  'Cancelable beforeModeChange event',
  'Fires cancelable war-before-mode-change before switching modes so hosts can veto transitions via preventDefault().',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.showModeSwitcher = true;
      let locked = true;
      s.addEventListener('war-before-mode-change', (e) => {
        if (locked) {
          e.preventDefault();
          log('Vetoed mode switch');
        }
      });
      await s.updateComplete;
      demo.button('Try setMode("quarter")', () => {
        log(`setMode -> ${String(s.setMode('quarter'))}`);
      });
      demo.button('Toggle lock', () => {
        locked = !locked;
        log(`locked=${String(locked)}`);
      });
    },
    code: `picker.addEventListener('war-before-mode-change', (e) => {
  e.preventDefault(); // vetoes mode change
});`,
  },
);

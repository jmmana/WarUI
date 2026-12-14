import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A01-F21',
  'Auto-switch mode from typed input',
  'Detects the mode from typed text (e.g. "Q3 2025") and switches automatically when permitted by allowedModes and war-before-mode-change.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.editable = true;
      s.autoSwitchModeOnInput = true;
      s.allowedModes = ['month-year', 'quarter', 'half-year'];
      await s.updateComplete;
      demo.button('Type "Q3 2025"', async () => {
        const input = s.shadowRoot?.querySelector<HTMLInputElement>('.myp-input');
        if (input) {
          input.value = 'Q3 2025';
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        }
        await s.updateComplete;
        log(`mode=${s.getMode()}, value=${JSON.stringify(s.getValue())}`);
      });
    },
    code: `picker.editable = true;
picker.autoSwitchModeOnInput = true;`,
  },
);

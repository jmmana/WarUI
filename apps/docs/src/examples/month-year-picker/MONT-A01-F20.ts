import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A01-F20',
  'Mode-aware typed input parsing',
  'Parses typed strings according to the active mode with case/whitespace insensitivity, two-digit year pivot, and custom parseInput.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.editable = true;
      s.twoDigitYearPivot = 49;
      await s.updateComplete;
      demo.button('Parse "mar 2025"', async () => {
        const input = s.shadowRoot?.querySelector<HTMLInputElement>('.myp-input');
        if (input) {
          input.value = 'mar 2025';
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        }
        await s.updateComplete;
        log(JSON.stringify(s.getValue()));
      });
    },
    code: `picker.editable = true;
picker.twoDigitYearPivot = 49;`,
  },
);

import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A03-F15',
  'Quarter and half-year bulk selection',
  'Adds atomic Q1–Q4 and H1–H2 bulk toggle shortcuts supporting fiscalYearStartMonth year-boundary wrapping.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'multiple';
      s.showPeriodShortcuts = true;
      s.fiscalYearStartMonth = 1;
      s.show();
      await s.updateComplete;
      demo.button('Toggle Q1', async () => {
        s.shadowRoot
          ?.querySelector<HTMLButtonElement>("[data-shortcut-id='q1']")
          ?.click();
        await s.updateComplete;
        log(JSON.stringify(s.getSelection()));
      });
    },
    code: `picker.selectionMode = 'multiple';
picker.showPeriodShortcuts = true;`,
  },
);

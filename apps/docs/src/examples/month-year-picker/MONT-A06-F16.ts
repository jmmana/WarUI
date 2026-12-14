import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A06-F16',
  'Typed input validation against constraints',
  'Validates typed periods on Enter/blur against min/max, past/future, blackouts, and read-only rules with distinct error codes and aria-invalid.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.editable = true;
      s.min = '2020-01';
      s.blackoutPeriods = ['2025-08'];
      await s.updateComplete;
      s.addEventListener('war-validation-error', (e) => {
        const d = (e as CustomEvent<{ code: string; reason: string }>).detail;
        log(`validation error [${d.code}]: ${d.reason}`);
      });
    },
    code: `<war-month-year-picker editable min="2020-01"></war-month-year-picker>`,
  },
);

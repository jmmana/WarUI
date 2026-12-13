import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A06-F17',
  'Out-of-range input behaviour: reject, clamp or keep invalid',
  'Configures typed out-of-range handling as "reject" (revert), "clamp" (snap to min/max, never blackouts), or "keepInvalid".',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.editable = true;
      s.min = '2022-01';
      s.max = '2024-12';
      s.outOfRangeBehavior = 'clamp';
      await s.updateComplete;
    },
    code: `<war-month-year-picker editable min="2022-01" max="2024-12" out-of-range-behavior="clamp"></war-month-year-picker>`,
  },
);

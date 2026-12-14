import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A02-F09',
  'Open-ended range (no end)',
  'Allows committing a range with start set and end: null via allowOpenEnd and commitOpenRange("end").',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'range';
      s.allowOpenEnd = true;
      s.show();
      await s.updateComplete;
      demo.button('Commit open-ended from Jun 2025', async () => {
        s.setRange({ start: { year: 2025, month: 6 }, end: null });
        await s.updateComplete;
        log(JSON.stringify(s.getRangeValue()));
      });
    },
    code: `picker.selectionMode = 'range';
picker.allowOpenEnd = true;
picker.setRange({ start: { year: 2025, month: 6 }, end: null });`,
  },
);

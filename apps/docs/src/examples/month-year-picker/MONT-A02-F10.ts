import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A02-F10',
  'Open-start range (up to a month)',
  'Allows committing { start: null, end: X } via allowOpenStart and visually clamps shading to minPeriod.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'range';
      s.allowOpenStart = true;
      s.minPeriod = '2025-03';
      s.show();
      await s.updateComplete;
      demo.button('Up to Jun 2025', async () => {
        s.setRange({ start: null, end: { year: 2025, month: 6 } });
        await s.updateComplete;
        log(JSON.stringify(s.getRangeValue()));
      });
    },
    code: `picker.selectionMode = 'range';
picker.allowOpenStart = true;
picker.setRange({ start: null, end: { year: 2025, month: 6 } });`,
  },
);

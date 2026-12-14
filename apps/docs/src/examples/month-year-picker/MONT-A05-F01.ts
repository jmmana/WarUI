import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A05-F01',
  'Previous and next buttons step through years',
  'Steps the displayed year backward and forward via Previous and Next header buttons without mutating the selected value.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.viewYear = 2025;
      s.show();
      await s.updateComplete;
      s.addEventListener('war-navigate', (e) => {
        const d = (e as CustomEvent<{ direction: string; viewDate: string }>).detail;
        log(`navigate ${d.direction} -> ${d.viewDate}`);
      });
    },
    code: `<war-month-year-picker show-nav-buttons></war-month-year-picker>`,
  },
);

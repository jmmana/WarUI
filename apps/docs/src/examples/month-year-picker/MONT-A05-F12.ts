import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A05-F12',
  'Cancelable navigation events',
  'Emits a cancelable war-navigate event before moving and a war-navigated event after rendering completes.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.viewYear = 2026;
      s.show();
      await s.updateComplete;
      s.addEventListener('war-navigate', (e) => {
        const d = (e as CustomEvent<{ to: { year: number } }>).detail;
        if (d.to.year > 2026) {
          e.preventDefault();
          log(`blocked navigation to ${d.to.year}`);
        }
      });
    },
    code: `picker.addEventListener('war-navigate', (e) => { if (e.detail.to.year > 2026) e.preventDefault(); });`,
  },
);

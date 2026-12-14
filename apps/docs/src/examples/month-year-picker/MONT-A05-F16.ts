import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A05-F16',
  'Initial scroll position and scroll-to-selection',
  'Positions the view on value, initialViewDate, or today via openTo and exposes scrollToValue() to re-center at any time.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.value = '2003-05';
      s.yearListMode = 'infinite';
      s.show();
      await s.updateComplete;
      demo.button('Scroll to value', async () => {
        s.scrollToValue();
        await s.updateComplete;
        log(`centered on ${s.viewYear}`);
      });
    },
    code: `picker.value = '2003-05'; picker.scrollToValue();`,
  },
);

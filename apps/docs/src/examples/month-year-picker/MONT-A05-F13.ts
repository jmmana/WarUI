import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A05-F13',
  'Programmatic navigation API',
  'Exposes goTo(date), navigate(direction, kind), setView(view), and getVisibleRange() plus controlled viewDate bindings.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.viewYear = 2025;
      s.show();
      await s.updateComplete;
      demo.button('Jump to 2020-01', async () => {
        const res = s.goTo('2020-01');
        await s.updateComplete;
        const range = s.getVisibleRange();
        log(`goTo=${res.year}-${res.month} visible=${range.startYear}..${range.endYear}`);
      });
    },
    code: `picker.goTo('2020-01'); picker.getVisibleRange();`,
  },
);

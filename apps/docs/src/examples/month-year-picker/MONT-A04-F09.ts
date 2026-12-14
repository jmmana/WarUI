import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A04-F09',
  'Topmost View Limit',
  'Caps drill-up navigation at topmostView and logs a warning if configured below deepestView.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.topmostView = 'year';
      s.show();
      await s.updateComplete;
      demo.button('Drill up twice', async () => {
        const a = await s.drillUp();
        const b = await s.drillUp();
        await s.updateComplete;
        log(`first=${String(a)}, second=${String(b)}, view=${s.getView()}`);
      });
    },
    code: `picker.topmostView = 'year';
await picker.drillUp(); // true -> 'year'
await picker.drillUp(); // false`,
  },
);

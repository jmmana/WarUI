import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A04-F06',
  'Drill-Up via Header Title',
  'Clicking the header title drills up to the next broader view with reason "drill-up" and disables at topmostView.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.topmostView = 'decade';
      s.show();
      await s.updateComplete;
      demo.button('Drill up', async () => {
        const ok = await s.drillUp();
        await s.updateComplete;
        log(`drillUp=${String(ok)}, view=${s.getView()}`);
      });
    },
    code: `await picker.drillUp();`,
  },
);

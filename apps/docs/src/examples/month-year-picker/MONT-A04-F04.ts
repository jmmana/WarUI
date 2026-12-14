import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A04-F04',
  'Century View (Millennium Page)',
  'Adds a 10-century millennium grid reachable when topmostView is set to "century", drilling down into that century’s decade view.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.topmostView = 'century';
      s.startView = 'century';
      s.show();
      await s.updateComplete;
      demo.button('Drill into 2100–2199', async () => {
        await s.drillDown(2100);
        await s.updateComplete;
        log(`view=${s.getView()}, year=${s.viewYear}`);
      });
    },
    code: `picker.topmostView = 'century';
picker.startView = 'century';`,
  },
);

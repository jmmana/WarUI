import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A04-F08',
  'Configurable Deepest View (Year-Only Picker)',
  'Stops drill-down at deepestView="year" so clicking a year commits immediately normalized to January of that year.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.deepestView = 'year';
      s.startView = 'year';
      s.show();
      await s.updateComplete;
      demo.button('Try drillDown() at deepestView', async () => {
        const ok = await s.drillDown(2025);
        log(`drillDown=${String(ok)}, view=${s.getView()}`);
      });
    },
    code: `picker.deepestView = 'year';
picker.startView = 'year';`,
  },
);

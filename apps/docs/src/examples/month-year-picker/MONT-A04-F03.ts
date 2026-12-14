import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A04-F03',
  'Decade View (Century Page)',
  'Renders the 10 decades of a century in ascending order with configurable decadeStart alignment.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.startView = 'decade';
      s.decadeStart = 2000;
      s.defaultValue = '2025-03';
      s.show();
      await s.updateComplete;
      demo.button('Inspect decade view', () => {
        log(`view=${s.getView()}`);
      });
    },
    code: `picker.startView = 'decade';
picker.decadeStart = 2000;`,
  },
);

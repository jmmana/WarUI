import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A04-F02',
  'Year Grid View (Decade Page)',
  'Displays years in ascending order with a decade range header, today marker, and selected-year highlight.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.startView = 'year';
      s.yearsPerPage = 10;
      s.defaultValue = '2025-03';
      s.show();
      await s.updateComplete;
      demo.button('Inspect view', () => {
        log(`view=${s.getView()}`);
      });
    },
    code: `picker.startView = 'year';
picker.yearsPerPage = 10;`,
  },
);

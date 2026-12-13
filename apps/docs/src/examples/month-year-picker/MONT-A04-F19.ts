import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A04-F19',
  'Min/Max Constraints Across Views',
  'Aggregate cells in year/decade views disable when fully out of range and carry data-partial when partially available.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.startView = 'year';
      s.viewYear = 2015;
      s.minPeriod = '2015-03';
      s.maxPeriod = '2030-10';
      s.show();
      await s.updateComplete;
    },
    code: `<war-month-year-picker start-view="year" min-period="2015-03" max-period="2030-10"></war-month-year-picker>`,
  },
);

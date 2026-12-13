import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A04-F20',
  'Current and Selected Markers Per View',
  'Highlights the current period and propagates the selected marker upward to ancestor year and decade cells.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.startView = 'year';
      s.value = '2012-05';
      s.viewYear = 2012;
      s.showToday = true;
      s.today = new Date(2015, 0, 1);
      s.show();
      await s.updateComplete;
    },
    code: `picker.value = '2012-05'; picker.showToday = true; picker.today = new Date(2015, 0, 1);`,
  },
);

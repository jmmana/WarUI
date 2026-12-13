import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A05-F10',
  'Year dropdown range and ordering',
  'Configures absolute or relative yearSelectRange and asc/desc ordering, clipped to minDate/maxDate.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.headerMode = 'selects';
      s.headerZoom = false;
      s.yearSelectRange = { start: -120, end: 0, relative: true };
      s.yearSelectOrder = 'desc';
      s.show();
      await s.updateComplete;
    },
    code: `picker.headerMode = 'selects'; picker.yearSelectRange = { start: -120, end: 0, relative: true }; picker.yearSelectOrder = 'desc';`,
  },
);

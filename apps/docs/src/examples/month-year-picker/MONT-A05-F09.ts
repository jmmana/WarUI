import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A05-F09',
  'Header select dropdowns',
  'Renders a native year <select> dropdown in the header synchronized with Previous/Next buttons.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.headerMode = 'selects';
      s.headerZoom = false;
      s.show();
      await s.updateComplete;
    },
    code: `<war-month-year-picker header-mode="selects" .headerZoom=${false}></war-month-year-picker>`,
  },
);

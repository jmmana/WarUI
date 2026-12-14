import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A05-F20',
  'RTL mirroring of navigation controls',
  'Mirrors navigation chevrons, slide direction, and ArrowLeft/ArrowRight grid movement in RTL locales while keeping accessible names intact.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.dir = 'rtl';
      s.locale = 'ar-EG';
      s.show();
      await s.updateComplete;
    },
    code: `<war-month-year-picker dir="rtl" locale="ar-EG"></war-month-year-picker>`,
  },
);

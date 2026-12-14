import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A04-F27',
  'Locale, Calendar Numerals and RTL in Views',
  'Renders localized month names, Arabic-Indic numerals, and automatic RTL reading direction across every view.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.locale = 'ar-EG';
      s.numberingSystem = 'arab';
      s.show();
      await s.updateComplete;
    },
    code: `<war-month-year-picker locale="ar-EG" numbering-system="arab"></war-month-year-picker>`,
  },
);

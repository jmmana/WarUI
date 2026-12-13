import { defineMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default defineMonthYearPickerExample({
  id: 'MONT-A04-F27',
  title: 'Locale, Calendar Numerals and RTL in Views',
  description:
    'Renders localized month names, Arabic-Indic numerals, and automatic RTL reading direction across every view.',
  props: {
    inline: true,
    viewYear: 2025,
    locale: 'ar-EG',
    numberingSystem: 'arab',
  },
});

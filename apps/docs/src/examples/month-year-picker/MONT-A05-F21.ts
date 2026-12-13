import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A05-F21',
  'Localized labels and custom navigation icons',
  'Supports message templates with {year}/{range} placeholders and custom aria-hidden navigation icons.',
  {
    setup: async (demo) => {
      const { s } = demo;
      s.viewYear = 2025;
      s.messages = {
        prevLabel: 'Vorheriges Jahr ({year})',
        nextLabel: 'Nächstes Jahr ({year})',
      };
      s.prevIcon = () => '←';
      s.nextIcon = () => '→';
      s.show();
      await s.updateComplete;
    },
    code: `picker.messages = { prevLabel: 'Vorheriges Jahr ({year})' }; picker.prevIcon = () => '←';`,
  },
);

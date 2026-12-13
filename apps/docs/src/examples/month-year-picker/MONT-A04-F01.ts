import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A04-F01',
  'Default Month Grid View',
  'Renders the 12 months of the active year in calendar order with localized labels and accessible full month-year names.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.inline = true;
      s.locale = 'en-US';
      s.viewYear = 2025;
      await s.updateComplete;
      demo.button('Switch locale de-DE', async () => {
        s.locale = s.locale === 'de-DE' ? 'en-US' : 'de-DE';
        await s.updateComplete;
        log(`locale=${s.locale}`);
      });
    },
    code: `picker.inline = true;
picker.locale = 'en-US';`,
  },
);

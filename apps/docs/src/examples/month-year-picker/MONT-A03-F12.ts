import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A03-F12',
  'Custom chip and summary label formatting',
  'Formats chip text via formatChip(item, locale) while keeping accessible labels in full long form.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'multiple';
      s.locale = 'en-US';
      s.defaultMultiValue = ['2025-03', '2025-09'];
      s.formatChip = (item, loc) => `${loc}:M${item.month}`;
      await s.updateComplete;
      demo.button('Switch locale to es-ES', async () => {
        s.locale = s.locale === 'en-US' ? 'es-ES' : 'en-US';
        await s.updateComplete;
        log(`locale=${s.locale}`);
      });
    },
    code: `picker.formatChip = (item, locale) => \`\${locale}:M\${item.month}\`;`,
  },
);

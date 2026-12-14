import { warMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default warMonthYearPickerExample(
  'MONT-A02-F20',
  'Span length indicator',
  'Displays inclusive span length with pluralization, limit state (ok, under-min, over-max), and custom formatSpanLength.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      s.selectionMode = 'range';
      s.showSpanLength = true;
      s.minSpan = 3;
      s.maxSpan = 6;
      s.defaultRangeValue = {
        start: { year: 2025, month: 4 },
        end: { year: 2025, month: 6 },
      };
      s.show();
      await s.updateComplete;
      demo.button('Inspect indicator', () => {
        const text = s.shadowRoot
          ?.querySelector('.myp-span-indicator')
          ?.textContent?.trim();
        log(text ?? '');
      });
    },
    code: `picker.selectionMode = 'range';
picker.showSpanLength = true;`,
  },
);

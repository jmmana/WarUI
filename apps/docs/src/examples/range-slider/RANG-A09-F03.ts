import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A09-F03',
  'Locale number formatting',
  'Numbers follow the locale and number format options.',
  {
    attributes: [
      ['label', 'Amount'],
      ['value', '1000.5,25000'],
      ['max', '100000'],
      ['precision', '2'],
    ],
    setup: ({ s, button }) => {
      for (const locale of ['en-US', 'de-DE', 'en-IN'])
        button(locale, () => {
          s.locale = locale;
        });
      button('Compact', () => {
        s.numberFormat = 'compact';
      });
    },
    code: "for (const locale of ['en-US', 'de-DE', 'en-IN']) button(locale, () => { s.locale = locale; });\nbutton('Compact', () => { s.numberFormat = 'compact'; });",
  },
);

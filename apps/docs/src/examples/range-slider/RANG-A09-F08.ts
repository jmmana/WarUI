import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A09-F08',
  'Locale switching at run time',
  'Switching locale changes texts and formats and keeps the range.',
  {
    attributes: [
      ['label', 'Precio'],
      ['value', '1500,8000'],
      ['max', '10000'],
      ['reset-button', true],
      ['apply', true],
    ],
    setup: ({ s, button }) => {
      for (const locale of ['en-US', 'es-ES'])
        button(locale, () => {
          s.locale = locale;
        });
    },
    code: "for (const locale of ['en-US', 'es-ES']) button(locale, () => { s.locale = locale; });",
  },
);

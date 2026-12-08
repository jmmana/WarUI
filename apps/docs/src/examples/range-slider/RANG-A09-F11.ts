import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A09-F11',
  'Pseudo-locale and layout testing',
  'The pseudo-locale expands built-in strings so truncation and untranslated text show up.',
  {
    attributes: [
      ['label', 'Pseudo'],
      ['value', '0,100'],
      ['open-start', true],
      ['open-end', true],
      ['reset-button', true],
      ['apply', true],
    ],
    setup: ({ s, button }) => {
      button('Toggle pseudo-locale', () => {
        s.pseudoLocale = !s.pseudoLocale;
      });
    },
    code: "button('Toggle pseudo-locale', () => { s.pseudoLocale = !s.pseudoLocale; });",
  },
);

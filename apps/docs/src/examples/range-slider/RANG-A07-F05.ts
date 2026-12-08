import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A07-F05',
  'Data as text alternative',
  'The same information is available as text, matching the visual.',
  {
    attributes: [
      ['label', 'Price'],
      ['value', '20,80'],
      ['text-alternative', 'visible'],
      ['currency', 'USD'],
    ],
    setup: ({ s, log, button }) => {
      button('describe()', () => log(s.describe()));
    },
    code: "button('describe()', () => log(s.describe()));",
  },
);

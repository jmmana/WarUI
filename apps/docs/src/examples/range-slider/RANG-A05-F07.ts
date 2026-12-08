import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A05-F07',
  'Applied filter chips',
  'An applied filter appears as a chip that removes it.',
  {
    attributes: [
      ['label', 'Price'],
      ['value', '30,60'],
      ['default-value', '0,100'],
      ['chip', true],
    ],
    setup: ({ s, button }) => {
      button('Custom chip text', () => {
        s.chipTemplate = (text) => `Showing ${text}`;
      });
    },
    code: "button('Custom chip text', () => { s.chipTemplate = (text) => `Showing ${text}`; });",
  },
);

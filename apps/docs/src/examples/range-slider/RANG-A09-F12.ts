import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A09-F12',
  'Vertical and complex scripts',
  'Vertical writing and taller lines keep complex-script labels unclipped.',
  {
    attributes: [
      ['label', '価格 / मूल्य'],
      ['value', '20,80'],
      ['ticks', '25'],
    ],
    setup: ({ s, button }) => {
      button('Vertical labels', () => {
        s.writingMode = 'vertical-rl';
        s.style.marginBlockEnd = '3rem';
      });
      button('Line height 2', () => {
        s.lineHeight = 2;
      });
    },
    code: "button('Vertical labels', () => { s.writingMode = 'vertical-rl'; s.style.marginBlockEnd = '3rem'; });\nbutton('Line height 2', () => { s.lineHeight = 2; });",
  },
);

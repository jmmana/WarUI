import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A08-F09',
  'Typography and number styling',
  'Font scale changes text size; digits stay aligned.',
  {
    attributes: [
      ['label', 'Type'],
      ['value', '20,80'],
      ['end-labels', true],
    ],
    setup: ({ s, button }) => {
      button('Larger', () => {
        s.fontScale = 1.4;
      });
      button('Serif', () =>
        s.style.setProperty('--war-font-family', 'Georgia, serif'),
      );
    },
    code: "button('Larger', () => { s.fontScale = 1.4; });\nbutton('Serif', () => s.style.setProperty('--war-font-family', 'Georgia, serif'));",
  },
);

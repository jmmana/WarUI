import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A11-F09',
  'Resize and container responsiveness',
  'The layout adapts to its container width without flicker.',
  {
    attributes: [
      ['label', 'Resize'],
      ['value', '20,80'],
      ['ticks', '20'],
      ['end-labels', true],
    ],
    setup: ({ s, button }) => {
      button('Narrow', () => {
        s.style.inlineSize = '12rem';
      });
      button('Wide', () => {
        s.style.inlineSize = '30rem';
      });
      button('resize-mode none', () => {
        s.resizeMode = 'none';
      });
    },
    code: "button('Narrow', () => { s.style.inlineSize = '12rem'; });\nbutton('Wide', () => { s.style.inlineSize = '30rem'; });\nbutton('resize-mode none', () => { s.resizeMode = 'none'; });",
  },
);

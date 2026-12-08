import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A04-F07',
  'Responsive width and wrapping',
  'A narrow container hides tick labels so nothing overlaps.',
  {
    attributes: [
      ['label', 'Responsive'],
      ['value', '20,80'],
      ['ticks', '20'],
      ['min-size', '240'],
    ],
    setup: ({ s, button }) => {
      button('Narrow 180px', () => {
        s.style.inlineSize = '180px';
      });
      button('Wide', () => {
        s.style.inlineSize = '28rem';
      });
    },
    code: "button('Narrow 180px', () => { s.style.inlineSize = '180px'; });\nbutton('Wide', () => { s.style.inlineSize = '28rem'; });",
  },
);

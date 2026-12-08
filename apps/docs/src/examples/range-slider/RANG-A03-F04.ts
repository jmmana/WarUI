import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A03-F04',
  'Logarithmic and custom scales',
  'The track can be linear, logarithmic or follow your own function.',
  {
    attributes: [
      ['label', 'Hz'],
      ['value', '10,1000'],
      ['min', '1'],
      ['max', '10000'],
      ['scale', 'log'],
      ['ticks', true],
    ],
    setup: ({ s, button }) => {
      button('Linear', () => {
        s.scale = 'linear';
      });
      button('Custom square root', () => {
        s.scaleFn = {
          toPosition: (v, min, max) => Math.sqrt((v - min) / (max - min)),
          fromPosition: (r, min, max) => min + r * r * (max - min),
        };
        s.scale = 'custom';
      });
    },
    code: "button('Linear', () => { s.scale = 'linear'; });\nbutton('Custom square root', () => { s.scaleFn = { toPosition: (v, min, max) => Math.sqrt((v - min) / (max - min)), fromPosition: (r, min, max) => min + r * r * (max - min) }; s.scale = 'custom'; });",
  },
);

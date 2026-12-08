import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A02-F05',
  'Step, snapping and tick stops',
  'Values snap to the step, or to a list of stops.',
  {
    attributes: [
      ['label', 'Snap'],
      ['value', '20,80'],
      ['step', '20'],
      ['ticks', '20'],
    ],
    setup: ({ s, button }) => {
      button('Stops XS to XL', () => {
        s.ticks = null;
        s.stops = ['XS', 'S', 'M', 'L', 'XL'];
        s.value = ['S', 'L'];
      });
    },
    code: "button('Stops XS to XL', () => { s.ticks = null; s.stops = ['XS', 'S', 'M', 'L', 'XL']; s.value = ['S', 'L']; });",
  },
);

import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A09-F01',
  'Right-to-left mirroring',
  'In right-to-left the minimum is on the right and arrows follow.',
  {
    attributes: [
      ['label', 'السعر'],
      ['value', '20,60'],
      ['end-labels', true],
      ['ticks', '25'],
      ['dir', 'rtl'],
    ],
    setup: ({ s, button }) => {
      button('Toggle direction', () => {
        s.dir = s.dir === 'rtl' ? 'ltr' : 'rtl';
      });
    },
    code: "button('Toggle direction', () => { s.dir = s.dir === 'rtl' ? 'ltr' : 'rtl'; });",
  },
);

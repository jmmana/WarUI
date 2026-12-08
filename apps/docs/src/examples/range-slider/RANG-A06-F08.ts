import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A06-F08',
  'Analytics-free usage hooks',
  'getStats counts interactions locally; nothing leaves the page.',
  {
    setup: ({ s, log, button }) => {
      button('getStats()', () => log(s.getStats()));
    },
    code: "button('getStats()', () => log(s.getStats()));",
  },
);

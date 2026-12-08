import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A02-F03',
  'Click on the track',
  'Click the track and the nearest thumb jumps there; it can be turned off.',
  {
    setup: ({ s, log, button }) => {
      button('Toggle track click', () => {
        s.trackClick = !s.trackClick;
        log(`trackClick: ${s.trackClick}`);
      });
    },
    code: "button('Toggle track click', () => { s.trackClick = !s.trackClick; log(`trackClick: ${s.trackClick}`); });",
  },
);

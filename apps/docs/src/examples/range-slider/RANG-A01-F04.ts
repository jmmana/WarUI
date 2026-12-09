import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A01-F04',
  'Maximum span limit',
  'The span is capped at max-span nights; pull-along drags the other thumb.',
  {
    attributes: [
      ['label', 'Nights'],
      ['value', '10,30'],
      ['max-span', '30'],
    ],
    setup: ({ s, log, button }) => {
      button('Pull along', () => {
        s.pullAlong = !s.pullAlong;
        log(`pull-along: ${s.pullAlong}`);
      });
    },
    code: "button('Pull along', () => { s.pullAlong = !s.pullAlong; log(`pull-along: ${s.pullAlong}`); });",
  },
);

import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A11-F07',
  'Error boundaries and recovery',
  'A throwing formatter shows an error state with a retry.',
  {
    setup: ({ s, button }) => {
      button('Break the tick format', () => {
        s.ticks = 25;
        s.tickFormat = () => {
          throw new Error('formatter failed');
        };
      });
      button('Fix it, then press Retry', () => {
        s.tickFormat = null;
      });
    },
    code: "button('Break the tick format', () => { s.ticks = 25; s.tickFormat = () => { throw new Error('formatter failed'); }; });\nbutton('Fix it, then press Retry', () => { s.tickFormat = null; });",
  },
);

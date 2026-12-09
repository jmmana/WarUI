import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A03-F01',
  'Tick marks and labels',
  'Tick marks with labels follow the interval and a custom tick format.',
  {
    attributes: [
      ['label', 'Ticks'],
      ['value', '20,80'],
      ['ticks', '20'],
    ],
    setup: ({ s, button }) => {
      button('Every 25', () => {
        s.ticks = 25;
      });
      button('Custom format', () => {
        s.tickFormat = (raw) => `$${raw}`;
      });
    },
    code: "button('Every 25', () => { s.ticks = 25; });\nbutton('Custom format', () => { s.tickFormat = (raw) => `$${raw}`; });",
  },
);

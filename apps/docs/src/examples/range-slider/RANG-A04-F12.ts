import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A04-F12',
  'Print and static rendering',
  'Print mode renders the range as static text.',
  {
    setup: ({ s, button }) => {
      button('Toggle print view', () => {
        s.print = !s.print;
      });
    },
    code: "button('Toggle print view', () => { s.print = !s.print; });",
  },
);

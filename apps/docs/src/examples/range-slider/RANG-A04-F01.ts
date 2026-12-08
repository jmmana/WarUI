import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A04-F01',
  'Horizontal and vertical orientation',
  'The slider lies flat or stands up, and can run backwards.',
  {
    setup: ({ s, button }) => {
      button('Vertical', () => {
        s.orientation = 'vertical';
      });
      button('Horizontal', () => {
        s.orientation = 'horizontal';
      });
      button('Reverse', () => {
        s.reverse = !s.reverse;
      });
    },
    code: "button('Vertical', () => { s.orientation = 'vertical'; });\nbutton('Horizontal', () => { s.orientation = 'horizontal'; });\nbutton('Reverse', () => { s.reverse = !s.reverse; });",
  },
);

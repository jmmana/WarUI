import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A01-F03',
  'Minimum gap between thumbs',
  'The thumbs keep at least min-gap apart; block stops them and push moves the other one.',
  {
    attributes: [
      ['label', 'Window'],
      ['value', '40,60'],
      ['min-gap', '10'],
    ],
    setup: ({ s, button }) => {
      button('Gap mode: push', () => {
        s.gapMode = 'push';
      });
      button('Gap mode: block', () => {
        s.gapMode = 'block';
      });
    },
    code: "button('Gap mode: push', () => { s.gapMode = 'push'; });\nbutton('Gap mode: block', () => { s.gapMode = 'block'; });",
  },
);

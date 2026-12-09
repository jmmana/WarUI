import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A09-F07',
  'Plural-aware messages',
  'The result message changes form with the count.',
  {
    attributes: [
      ['label', 'Items'],
      ['value', '0,1'],
      ['max', '5'],
    ],
    setup: ({ s, button }) => {
      s.count = (from, to) => to - from;
      button('One result', () => s.setRange(0, 1));
      button('Three results', () => s.setRange(0, 3));
      button('Spanish', () => {
        s.locale = 'es';
      });
    },
    code: "s.count = (from, to) => to - from;\nbutton('One result', () => s.setRange(0, 1));\nbutton('Three results', () => s.setRange(0, 3));\nbutton('Spanish', () => { s.locale = 'es'; });",
  },
);

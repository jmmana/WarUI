import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A09-F05',
  'Bidirectional text',
  'Mixed-direction labels keep a stable order because they are isolated.',
  {
    attributes: [
      ['label', 'مبلغ (USD) 2026'],
      ['value', '20,80'],
      ['currency', 'USD'],
      ['bidi', 'isolate'],
    ],
    setup: ({ s, button }) => {
      button('Toggle direction', () => {
        s.dir = s.dir === 'rtl' ? 'ltr' : 'rtl';
      });
    },
    code: "button('Toggle direction', () => { s.dir = s.dir === 'rtl' ? 'ltr' : 'rtl'; });",
  },
);

import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A03-F10',
  'Result counts and live summary',
  'A result count and summary update with the range.',
  {
    attributes: [
      ['label', 'Price'],
      ['value', '20,60'],
      ['summary', 'from {from} to {to}'],
    ],
    setup: ({ s }) => {
      const prices = Array.from({ length: 200 }, (_, i) => (i * 7) % 101);
      s.count = (from, to) => prices.filter((p) => p >= from && p <= to).length;
    },
    code: 'const prices = Array.from({ length: 200 }, (_, i) => (i * 7) % 101);\ns.count = (from, to) => prices.filter((p) => p >= from && p <= to).length;',
  },
);

import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A11-F02',
  'Large data sets',
  'A very large data set is sampled and the view says it is summarised.',
  {
    attributes: [
      ['label', '200 000 points'],
      ['value', '20,60'],
      ['max-points', '20000'],
    ],
    setup: ({ s }) => {
      s.data = Array.from({ length: 200_000 }, (_, i) => (i * 13) % 101);
    },
    code: 's.data = Array.from({ length: 200_000 }, (_, i) => (i * 13) % 101);',
  },
);

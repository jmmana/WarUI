import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A02-F09',
  'Direct value entry',
  'Number inputs stay in sync with the thumbs and reject bad text.',
  {
    attributes: [
      ['label', 'Price'],
      ['value', '20,80'],
      ['inputs', true],
    ],
  },
);

import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A01-F10',
  'Default, reset and clear',
  'reset() returns to default-value and clear() selects the whole scale, each raising war-change.',
  {
    attributes: [
      ['label', 'Filter'],
      ['value', '40,60'],
      ['default-value', '20,80'],
      ['reset-button', true],
      ['clear-button', true],
    ],
  },
);

import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A05-F12',
  'Reset and clear actions',
  'Built-in Reset and Clear buttons.',
  {
    attributes: [
      ['label', 'Price'],
      ['value', '30,60'],
      ['default-value', '20,80'],
      ['reset-button', true],
      ['clear-button', true],
    ],
  },
);

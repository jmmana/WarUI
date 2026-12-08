import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A03-F09',
  'Min and max end labels',
  'The minimum and maximum are labelled at both ends.',
  {
    attributes: [
      ['label', 'Age'],
      ['value', '25,45'],
      ['min', '18'],
      ['max', '90'],
      ['end-labels', true],
    ],
  },
);

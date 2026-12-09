import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A04-F11',
  'Sticky and floating filter panel',
  'A filter button opens a panel; the range is applied with Apply.',
  {
    attributes: [
      ['label', 'Price'],
      ['value', '20,80'],
      ['filter-popover', true],
      ['apply', true],
    ],
  },
);

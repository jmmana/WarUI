import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A04-F10',
  'Value bubble and callouts',
  'A callout follows the active thumb with its value and the whole range.',
  {
    attributes: [
      ['label', 'Callout'],
      ['value', '20,80'],
      ['callout', true],
      ['tooltip', 'always'],
    ],
  },
);

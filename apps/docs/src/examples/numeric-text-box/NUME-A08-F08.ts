import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A08-F08',
  'Colour scales and categorical palettes',
  'The value tints the field along a scale.',
  [
    ['label', 'Score'],
    ['min', '0'],
    ['max', '100'],
    ['value', '80'],
    ['color-scale', 'sequential'],
    ['palette', 'success'],
    ['show-spinners', true],
    ['step', '10'],
  ],
);

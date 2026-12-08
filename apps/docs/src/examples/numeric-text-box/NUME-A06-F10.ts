import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A06-F10',
  'Animated value changes',
  'Changes count up to the new value.',
  [
    ['label', 'Counter'],
    ['animate', true],
    ['duration', '600'],
    ['motion', 'full'],
    ['value', '0'],
    ['show-spinners', true],
    ['step', '100'],
  ],
);
